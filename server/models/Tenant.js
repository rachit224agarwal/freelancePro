import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const tenantSchema = new mongoose.Schema({
  tenantId: { type: String, default: uuidv4, unique: true },
  name: { type: String, required: [true, 'Business name is required'], trim: true },
  plan: { type: String, enum: ['free', 'pro'], default: 'free' },
  invoiceCounter: { type: Number, default: 0 },
  settings: { type: Object, default: {} },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('Tenant', tenantSchema);