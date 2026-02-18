import { ApikeyModel, type ApiKey } from "../models/apikey.model";
import { DocumentModel, type Document } from "../models/document.model";
import { UserModel } from "../models/user.model";
import { addModelToSchema } from "../utils";
import { CollectionModel, type Collection } from "./../models/collection.model";

export const UserTC = addModelToSchema(UserModel);
export const CollectionTC = addModelToSchema(CollectionModel);
export const ApikeyTC = addModelToSchema(ApikeyModel);
export const DocumentTC = addModelToSchema(DocumentModel);

// auto create
CollectionTC.addRelation("user", {
  resolver: () => UserTC.mongooseResolvers.dataLoader(),
  prepareArgs: {
    _id: (source: Collection) => source.userId.toHexString(),
  },
  projection: { userId: 1 },
});

ApikeyTC.addRelation("user", {
  resolver: () => UserTC.mongooseResolvers.dataLoader(),
  prepareArgs: {
    _id: (source: ApiKey) => source.userId.toHexString(),
  },
  projection: { userId: 1 },
});

DocumentTC.addRelation("user", {
  resolver: () => UserTC.mongooseResolvers.dataLoader(),
  prepareArgs: {
    _id: (source: ApiKey) => source.userId.toHexString(),
  },
  projection: { userId: 1 },
});

DocumentTC.addRelation("collection", {
  resolver: () => CollectionTC.mongooseResolvers.dataLoader(),
  prepareArgs: {
    _id: (source: Document) => source.collectionId.toHexString(),
  },
  projection: { collectionId: 1 },
});
