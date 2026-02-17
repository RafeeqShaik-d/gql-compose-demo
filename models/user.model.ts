import { model, Schema, Document } from "mongoose";

interface IAddress {
  city?: string;
  country?: string;
}

interface IUser {
  name: string;
  age?: number;
  address?: IAddress[];
}

interface IUserDocument extends IUser, Document {}

const addressSchema = new Schema({
  city: String,
  country: String,
});

const schema = new Schema<IUserDocument>({
  name: { required: true, type: String },
  age: Number,
  address: [addressSchema],
});

export const UserModel = model<IUserDocument>("User", schema);
