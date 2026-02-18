import mongoose, { Document, Schema } from "mongoose";

export type Collection = {
  userId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
} & Document;

const schema = new Schema<Collection>({
  name: { required: true, type: String },
  description: { type: String },
  userId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
});

schema.index({ name: 1, userId: 1 }, { unique: true });

export const CollectionModel = mongoose.model<Collection>("Collection", schema);
