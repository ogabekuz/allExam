import { Schema, model } from "mongoose";

const PaymentSchema = new Schema({
 order_id: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
 status: { 
   type: String, 
   enum: ['pending', 'completed', 'failed', 'cancelled'], 
   default: 'pending' 
 }
}, { timestamps: true, versionKey: false });

const Payment = model('Payment', PaymentSchema);
export default Payment;