import { Schema, model } from "mongoose";

const ProductSchema = new Schema({
    name: { type: String, unique: true, required: true },
    Category_id: { type: Schema.Types.ObjectId, ref: 'Category'}
},{
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

ProductSchema.virtual('Review', {
    ref: 'Review',
    localField: '_id',
    foreignField: 'Product_id'
});

const Product = model('Product', ProductSchema);

export default Product;