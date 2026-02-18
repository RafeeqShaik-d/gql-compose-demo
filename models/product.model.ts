import { Document, model, Schema } from "mongoose";
import { addModelToSchema } from "../utils";
import {
  accessibleFieldsPlugin,
  type AccessibleRecordModel,
} from "@casl/mongoose";

interface Product {
  productName: string;
  price: Number;
  actualPrice: Number;
}

interface ProductDocument extends Document, Product {}

const schema = new Schema<ProductDocument>({
  productName: { required: true, type: String },
  price: { required: true, type: Number },
  actualPrice: { required: true, type: Number },
});

export const ProductModel = model<
  ProductDocument,
  AccessibleRecordModel<ProductDocument>
>("product", schema);
