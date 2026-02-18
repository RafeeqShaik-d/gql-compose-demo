import { Document, model, Schema } from "mongoose";
import { addModelToSchema } from "../utils";

export interface User {
  name: string;
  role: "admin" | "user";
}

export interface UserDocument extends Document, User {}

const schema = new Schema<UserDocument>({
  name: { requried: true, type: String },
  role: {
    requried: true,
    type: String,
    enum: ["admin", "user"],
    default: "user",
  },
});

export const UserModel = model<UserDocument>("user", schema);
