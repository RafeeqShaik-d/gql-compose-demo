import mongoose from "mongoose";
import { Schema, type Document, type mongo } from "mongoose";

export type Data = {
  userId: mongoose.Types.ObjectId;
  collectionId: mongoose.Types.ObjectId;
  documentId: mongoose.Types.ObjectId;
  data: mongoose.Schema.Types.Mixed;
} & Document;

const schema = new Schema<Data>({
  userId: { required: true, type: Schema.Types.ObjectId, ref: "User" },
  collectionId: {
    required: true,
    type: Schema.Types.ObjectId,
    ref: "Collection",
  },
  documentId: {
    required: true,
    type: Schema.Types.ObjectId,
    ref: "Document",
  },
  data: { required: true, type: Schema.Types.Mixed },
});

schema.index({ userId: 1 });
schema.index({ collectionId: 1 });
schema.index({ documentId: 1 });

export const DataModel = mongoose.model<Data>("Data", schema);
