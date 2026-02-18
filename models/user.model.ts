import { type AccessibleFieldsModel } from "@casl/mongoose";
import { Document, model, Schema } from "mongoose";

export interface User {
  name: string;
  role: "admin" | "user";
}

export interface UserDocument extends Document, User {}

const schema = new Schema<UserDocument>({
  name: { required: true, type: String },
  role: {
    required: true,
    type: String,
    enum: ["admin", "user"],
    default: "user",
  },
});

export const UserModel = model<
  UserDocument,
  AccessibleFieldsModel<UserDocument>
>("user", schema);
