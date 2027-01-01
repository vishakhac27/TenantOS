import mongoose from 'mongoose';

const wholeNumber = { validator: Number.isInteger, message: 'Must be a whole number' };

const planSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9-]{2,30}$/ },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 40 },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    priceMonthly: { type: Number, required: true, min: 0, validate: wholeNumber }, // smallest currency unit
    currency: { type: String, uppercase: true, trim: true, default: 'USD', match: /^[A-Z]{3}$/ },
    maxUsers: { type: Number, required: true, min: 1, validate: wholeNumber },
    highlights: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Plan', planSchema);