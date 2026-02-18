import { UserModel } from "../models/user.model";
import { addModelToSchema } from "../utils";
import { CollectionModel, type Collection } from "./../models/collection.model";

export const UserTC = addModelToSchema(UserModel);
export const CollectionTC = addModelToSchema(CollectionModel);

CollectionTC.addRelation("user", {
  resolver: () => UserTC.mongooseResolvers.dataLoader(),
  prepareArgs: {
    _id: (source: Collection) => source.userId.toHexString(),
  },
  projection: { userId: 1 },
});
