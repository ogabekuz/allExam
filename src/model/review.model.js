import { Schema, model } from "mongoose";

const ReviewSchema = new Schema({
    name: { type: String, unique: true, required: true },
    Product_id: { type: Schema.Types.ObjectId, ref: 'Product'}
});

const Review = model('Review', ReviewSchema);

export default Review;