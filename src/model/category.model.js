import { Schema, model } from "mongoose";

const CategorySchema = new Schema({
    name: { type: String, unique: true, required: true },
    
}, {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

CategorySchema.virtual('Product', {
    ref: 'Product',
    localField: "_id",
    foreignField: 'Category_id'
});

const Category = model('Category', CategorySchema);

export default Category;