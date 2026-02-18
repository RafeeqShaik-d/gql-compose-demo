// abilities.ts
import { AbilityBuilder, createMongoAbility } from "@casl/ability";
import { UserModel, type User } from "../models/user.model";
import { CollectionModel } from "../models/collection.model";

export function defineAbilityFor(user?: User) {
  const { can, cannot, build } = new AbilityBuilder(createMongoAbility);

  // Allow creating users (for registration)
  can("create", UserModel);

  // Allow reading all user fields
  can("read", UserModel, { _id: user?._id.toHexString() });

  // Explicitly deny reading password field
  cannot("read", UserModel, ["password"]);

  // collection resource
  can("read", CollectionModel, { userId: user?._id.toHexString() });

  return build();
}
