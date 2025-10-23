import { Schema, model } from "mongoose";
import { Roles } from "../const/index.js";

const ClientSchema = new Schema({
    full_name: { type: String, required: true },
    phone_number: { type: Number, unique: true, required: true },
    hashed_password: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    is_active: { type: Boolean, default: true },
    role: { type: String, enum: [Roles.CLIENT], default: Roles.CLIENT },
    device: { type: String, default: '' }
}, { timestamps: true, versionKey: false });

const Client = model('Client', ClientSchema);
export default Client;