// abilities.ts
import { AbilityBuilder, createMongoAbility } from "@casl/ability";
import type { UserDocument } from "../models/user.model";

export function defineAbilityFor(user: { _id: string; role: string }) {
  const { can, cannot, build } = new AbilityBuilder(createMongoAbility);

  if (user.role === "admin") {
    can("manage", "all");
  } else {
    can("read", "Product");
    can("update", "Product", { authorId: user._id }); // only own Products
    cannot("delete", "Product");
  }

  return build();
}
