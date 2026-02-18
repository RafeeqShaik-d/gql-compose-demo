import { UserModel } from "../models/user.model";
import { addModelToSchema } from "../utils";

export const UserModelTC = addModelToSchema(UserModel);
