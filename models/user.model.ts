import { Document, model, Schema } from "mongoose";
import { addModelToSchema } from "../utils";

interface User {
  name: string;
}

interface UserDocument extends Document, User {}

const schema = new Schema<UserDocument>({
  name: { requried: true, type: String },
});

export const UserModel = model<UserDocument>("user", schema);
