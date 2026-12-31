import mongoose from 'mongoose';
import { PLANS } from '../../config/tenantRules.js';

const planSchema = new mongoose.Schema(
  {
    code: { type: String, enum: PLANS, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    priceMonthly: { type: Number, required: true, min: 0 },
    maxUsers: { type: Number, required: true, min: 1 },
    features: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Plan', planSchema);
