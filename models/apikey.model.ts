import mongoose, { Schema, type Document } from "mongoose";

export type ApiKey = {
  userId: mongoose.Types.ObjectId;
  apiKeyHash: string;
} & Document;

const schema = new Schema<ApiKey>({
  userId: { required: true, type: Schema.Types.ObjectId, ref: "User" },
  apiKeyHash: { required: true, type: String },
});

schema.index({ userId: 1 });

schema.pre("save", function () {
  this.apiKeyHash = Bun.password.hashSync(this.apiKeyHash);
});

export const ApikeyModel = mongoose.model<ApiKey>("Apikey", schema);
