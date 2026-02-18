import mongoose, { Document, Schema } from "mongoose";

export type User = {
  email: string;
  name: string;
  company?: string;
  password?: string;
  role: "user" | "admin";
} & Document;

const schema = new Schema({
  email: { required: true, type: String, unique: true, lowercase: true },
  name: { required: true, type: String },
  company: { type: String },
  password: { type: String },
  role: { type: String, enum: ["user", "admin"], default: "user" },
});

schema.index({ email: 1 }, { unique: true });

schema.pre("save", async function () {
  if (this.password) {
    this.password = await Bun.password.hash(this.password);
  }
});

export const UserModel = mongoose.model("User", schema);
