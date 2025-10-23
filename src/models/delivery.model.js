import { Schema, model } from "mongoose";

const DeliverySchema = new Schema({
    order_id: { type: Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    address: { type: String, required: true }
}, { timestamps: true, versionKey: false });

const Delivery = model('Delivery', DeliverySchema);
export default Delivery;