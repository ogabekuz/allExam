import { Schema, model } from "mongoose";

const OrderSchema = new Schema({
 product_id: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
 quantity: { type: Number, required: true, min: 1 },
 client_id: { type: Schema.Types.ObjectId, ref: 'Client', required: true },
 total_price: { type: Number, required: true, min: 0 }
}, { timestamps: true, versionKey: false });

const Order = model('Order', OrderSchema);
export default Order;