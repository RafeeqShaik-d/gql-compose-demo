import mongoose, { Document, Schema } from "mongoose";
import { addModelToSchema } from "../utils";
import { ProductTC } from "./product.model";
import { UserTC } from "..";

interface Fav {
  userId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
}

interface FavDocument extends Document, Fav {}

const schema = new Schema<FavDocument>({
  userId: { required: true, type: Schema.Types.ObjectId },
  productId: { required: true, type: Schema.Types.ObjectId },
});

schema.index({ userId: 1, productId: 1 }, { unique: true });

export const FavModel = mongoose.model<FavDocument>("fav", schema);
