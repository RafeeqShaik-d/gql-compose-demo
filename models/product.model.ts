import { Document, model, Schema } from "mongoose";
import { addModelToSchema } from "../utils";

interface Product {
  productName: string;
  price: Number;
}

interface ProductDocument extends Document, Product {}

const schema = new Schema<ProductDocument>({
  productName: { requried: true, type: String },
  price: { requried: true, type: Number },
});

export const ProductModel = model<ProductDocument>("product", schema);
