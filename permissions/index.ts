// abilities.ts
import { AbilityBuilder, createMongoAbility } from "@casl/ability";
import { UserModel, type UserDocument } from "../models/user.model";
import { ProductModel } from "../models/product.model";

export function defineAbilityFor(user: UserDocument) {
  const { can, cannot, build } = new AbilityBuilder(createMongoAbility);
  can("read", UserModel);
  can("read", ProductModel, ["price", "productName"], { price: { $gt: 200 } });
  cannot("read", ProductModel, ["actualPrice"]);

  if (user.role === "admin") {
    can("manage", "all");
  } else {
  }

  return build();
}
