import { FavModel } from "../models/fav.model";
import { ProductModel } from "../models/product.model";
import { UserModel } from "../models/user.model";
import { addModelToSchema } from "../utils";

export const UserTC = addModelToSchema(UserModel);
export const FavTC = addModelToSchema(FavModel);
export const ProductTC = addModelToSchema(ProductModel);
