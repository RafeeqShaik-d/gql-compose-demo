// @ts-expect-error
import { composeWithRelay } from "graphql-compose-relay";

import type { AbilityTuple, MongoAbility, MongoQuery } from "@casl/ability";
import {
  accessibleBy,
  accessibleFieldsBy,
  type AccessibleModel,
} from "@casl/mongoose";
import { schemaComposer } from "graphql-compose";
import {
  composeMongoose,
  type ComposeMongooseOpts,
} from "graphql-compose-mongoose";
import _ from "lodash";
import type { Document, Model } from "mongoose";
import type { AccessibleFields } from "@casl/ability/extra";
import type { GraphQLResolveInfo } from "graphql";

/**
 * Extract requested field names from GraphQL query
 * Recursively traverses the selection set to get all requested fields
 */
function getRequestedFields(info: GraphQLResolveInfo): Set<string> {
  const fields = new Set<string>();

  function extractFields(selections: any, prefix = ""): void {
    if (!selections) return;

    for (const selection of selections) {
      if (selection.kind === "Field") {
        const fieldName = selection.name.value;

        // Skip GraphQL meta fields
        if (fieldName.startsWith("__")) continue;

        const fullPath = prefix ? `${prefix}.${fieldName}` : fieldName;
        fields.add(fieldName); // Add the field name without prefix for top-level checking

        // Recursively process nested selections
        if (selection.selectionSet) {
          extractFields(selection.selectionSet.selections, fullPath);
        }
      } else if (
        selection.kind === "InlineFragment" ||
        selection.kind === "FragmentSpread"
      ) {
        // Handle fragments
        if (selection.selectionSet) {
          extractFields(selection.selectionSet.selections, prefix);
        }
      }
    }
  }

  // Start extraction from the field nodes
  if (info.fieldNodes && info.fieldNodes.length > 0) {
    for (const fieldNode of info.fieldNodes) {
      if (fieldNode.selectionSet) {
        extractFields(fieldNode.selectionSet.selections);
      }
    }
  }

  return fields;
}

/**
 * Universal authorization wrapper that handles all types of operations
 * Applies appropriate filtering and permission checks based on operation type
 */
export function wrapWithAuthorization(model: any) {
  return (next: any) => async (rp: any) => {
    const ability = rp.context.ability as MongoAbility<
      AbilityTuple,
      MongoQuery
    >;

    // Determine operation type from resolver info
    const operationName = rp.info?.fieldName || "";
    const isReadOperation =
      operationName.includes("find") ||
      operationName.includes("ById") ||
      operationName.includes("ByIds") ||
      operationName.includes("One") ||
      operationName.includes("Many") ||
      operationName.includes("Count") ||
      operationName.includes("Connection") ||
      operationName.includes("Pagination");
    const isCreateOperation = operationName.includes("Create");
    const isUpdateOperation = operationName.includes("Update");
    const isRemoveOperation = operationName.includes("Remove");

    // Check permissions based on operation type
    if (isReadOperation) {
      if (!ability.can("read", model)) {
        throw new Error("Access restricted: Cannot read this resource");
      }

      // Apply record-level filtering for queries with filters
      if (rp.args.filter !== undefined) {
        if (rp.args.filter && Object.keys(rp.args.filter).length) {
          rp.args.filter = {
            $and: [accessibleBy(ability).ofType(model), rp.args.filter],
          };
        } else {
          rp.args.filter = accessibleBy(ability).ofType(model);
        }
      }
    } else if (isCreateOperation) {
      if (!ability.can("create", model)) {
        throw new Error("Access restricted: Cannot create this resource");
      }
    } else if (isUpdateOperation) {
      if (!ability.can("update", model)) {
        throw new Error("Access restricted: Cannot update this resource");
      }
    } else if (isRemoveOperation) {
      if (!ability.can("delete", model)) {
        throw new Error("Access restricted: Cannot delete this resource");
      }
    }

    // Check requested fields against allowed fields for read operations
    if (isReadOperation && rp.info) {
      const allowedFields = accessibleFieldsBy(ability).ofType(model);
      const requestedFields = getRequestedFields(rp.info);

      // Find fields that are requested but not allowed
      const forbiddenFields = Array.from(requestedFields).filter(
        (field) => !allowedFields.includes(field),
      );

      if (forbiddenFields.length > 0) {
        throw new Error(
          `Access denied: You do not have permission to access the following field(s): ${forbiddenFields.join(", ")}`,
        );
      }
    }

    // Execute the resolver
    const result = await next(rp);

    // Apply field-level filtering for read operations (as a safety measure)
    if (isReadOperation && result) {
      const allowedFields = accessibleFieldsBy(ability).ofType(model);

      // Handle array results (findMany, findByIds, etc.)
      if (Array.isArray(result)) {
        return result.map((item: any) => _.pick(item, allowedFields));
      }

      // Handle single item results (findOne, findById, etc.)
      if (typeof result === "object" && !Array.isArray(result)) {
        return _.pick(result, allowedFields);
      }
    }

    return result;
  };
}

export function addModelToSchema<T extends Document>(
  model: any,
  opts?: ComposeMongooseOpts,
) {
  const TC = composeMongoose(model as any, opts);
  const name = TC.getTypeName().toLowerCase();

  TC.setRecordIdFn((obj) => obj._id.toHexString());

  TC.addResolver({
    name: "findById",
    type: TC,
    args: { _id: "MongoID!" },
    resolve: async ({ args }: any) => model.findById(args._id),
  });

  composeWithRelay(TC);

  // Create the universal authorization wrapper for this model
  const authWrapper = wrapWithAuthorization(model);

  // Apply authorization to all query resolvers
  schemaComposer.Query.addFields({
    [`${name}ById`]: TC.mongooseResolvers.findById().wrapResolve(authWrapper),
    [`${name}ByIds`]: TC.mongooseResolvers.findByIds().wrapResolve(authWrapper),
    [`${name}One`]: TC.mongooseResolvers.findOne().wrapResolve(authWrapper),
    [`${name}Many`]: TC.mongooseResolvers.findMany().wrapResolve(authWrapper),
    [`${name}Count`]: TC.mongooseResolvers.count().wrapResolve(authWrapper),
    [`${name}Connection`]: TC.mongooseResolvers
      .connection()
      .wrapResolve(authWrapper),
    [`${name}Pagination`]: TC.mongooseResolvers
      .pagination()
      .wrapResolve(authWrapper),
  });

  // Apply authorization to all mutation resolvers
  schemaComposer.Mutation.addFields({
    [`${name}CreateOne`]: TC.mongooseResolvers
      .createOne()
      .wrapResolve(authWrapper),
    [`${name}CreateMany`]: TC.mongooseResolvers
      .createMany()
      .wrapResolve(authWrapper),
    [`${name}UpdateById`]: TC.mongooseResolvers
      .updateById()
      .wrapResolve(authWrapper),
    [`${name}UpdateOne`]: TC.mongooseResolvers
      .updateOne()
      .wrapResolve(authWrapper),
    [`${name}UpdateMany`]: TC.mongooseResolvers
      .updateMany()
      .wrapResolve(authWrapper),
    [`${name}RemoveById`]: TC.mongooseResolvers
      .removeById()
      .wrapResolve(authWrapper),
    [`${name}RemoveOne`]: TC.mongooseResolvers
      .removeOne()
      .wrapResolve(authWrapper),
    [`${name}RemoveMany`]: TC.mongooseResolvers
      .removeMany()
      .wrapResolve(authWrapper),
  });

  return TC;
}
