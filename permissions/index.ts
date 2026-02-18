// abilities.ts
import { AbilityBuilder, createMongoAbility } from "@casl/ability";
import { UserModel, type User } from "../models/user.model";

export function defineAbilityFor(user?: User) {
  const { can, cannot, build } = new AbilityBuilder(createMongoAbility);

  can("read", UserModel, { _id: user?._id.toHexString() });
  cannot("read", UserModel, ["password"]);

  return build();
}
