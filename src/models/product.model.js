import { Schema, model } from "mongoose";

const ProductSchema = new Schema({
    name: { type: String, required: true },
    price: { type: Number },
    quantity: { type: Number },
    description: { type: String },
    clientId: { type: Schema.Types.ObjectId, ref: 'Client' },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category' },
    images: { type: String }
}, { timestamps: true, versionKey: false });

const Product = model('Product', ProductSchema);
export default Product;
