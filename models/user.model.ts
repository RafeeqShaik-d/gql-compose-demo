import mongoose, { Document, Schema } from "mongoose";

export type User = {
  email: string;
  name: string;
  company?: string;
  password?: string;
  role: "user" | "admin";
} & Document;

const schema = new Schema({
  email: { required: true, type: String, lowercase: true },
  name: { required: true, type: String },
  company: { type: String },
  password: { type: String },
  role: { type: String, enum: ["user", "admin"], default: "user" },
});

schema.index({ email: 1 }, { unique: true });

schema.pre("save", function () {
  if (this.password) {
    this.password = Bun.password.hashSync(this.password);
  }
});

export const UserModel = mongoose.model("User", schema);
