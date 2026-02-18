// @ts-expect-error
import { composeWithRelay } from "graphql-compose-relay";

import { schemaComposer } from "graphql-compose";
import {
  composeMongoose,
  type ComposeMongooseOpts,
} from "graphql-compose-mongoose";
import type { Document } from "mongoose";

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

  // Apply authorization to all query resolvers
  schemaComposer.Query.addFields({
    [`${name}ById`]: TC.mongooseResolvers.findById(),
    [`${name}ByIds`]: TC.mongooseResolvers.findByIds(),
    [`${name}One`]: TC.mongooseResolvers.findOne(),
    [`${name}Many`]: TC.mongooseResolvers.findMany(),
    [`${name}Count`]: TC.mongooseResolvers.count(),
    [`${name}Connection`]: TC.mongooseResolvers.connection(),
    [`${name}Pagination`]: TC.mongooseResolvers.pagination(),
  });

  // Apply authorization to all mutation resolvers
  schemaComposer.Mutation.addFields({
    [`${name}CreateOne`]: TC.mongooseResolvers.createOne(),
    [`${name}CreateMany`]: TC.mongooseResolvers.createMany(),
    [`${name}UpdateById`]: TC.mongooseResolvers.updateById(),
    [`${name}UpdateOne`]: TC.mongooseResolvers.updateOne(),
    [`${name}UpdateMany`]: TC.mongooseResolvers.updateMany(),
    [`${name}RemoveById`]: TC.mongooseResolvers.removeById(),
    [`${name}RemoveOne`]: TC.mongooseResolvers.removeOne(),
    [`${name}RemoveMany`]: TC.mongooseResolvers.removeMany(),
  });

  return TC;
}
