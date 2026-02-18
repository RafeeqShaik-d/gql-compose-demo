import mongoose from "mongoose";
import { Schema, type Document as _D } from "mongoose";

export type DocumentField = {
  name: string;
  type: "date" | "string" | "number" | "boolean" | "rich-text";
  required?: boolean;
};

export type Document = {
  userId: mongoose.Types.ObjectId;
  collectionId: mongoose.Types.ObjectId;
  fields: DocumentField[];
} & _D;

const fieldSchema = new Schema<DocumentField>(
  {
    name: { required: true, type: String },
    type: {
      required: true,
      type: String,
      enum: ["date", "string", "number", "boolean", "rich-text"],
    },
    required: { type: Boolean, default: false },
  },
  { _id: false },
);

const schema = new Schema<Document>({
  userId: { required: true, type: Schema.Types.ObjectId, ref: "User" },
  collectionId: {
    required: true,
    type: Schema.Types.ObjectId,
    ref: "Collection",
  },
  fields: { required: true, type: [fieldSchema] },
});

schema.index({ userId: 1 });
schema.index({ collectionId: 1 });

export const DocumentModel = mongoose.model<Document>("Document", schema);
