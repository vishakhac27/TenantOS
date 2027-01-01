import mongoose from 'mongoose';

// A single record with key "platform"
const platformSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'platform' },
    platformName: { type: String, trim: true, default: 'TenantOS' },
    supportEmail: { type: String, trim: true, lowercase: true, default: '' },
    currency: { type: String, uppercase: true, trim: true, default: 'USD' },
    invoiceDueDays: { type: Number, default: 7 },
    invoiceSeq: { type: Number, default: 0 }, // counter for invoice numbers
  },
  { timestamps: true }
);

export default mongoose.model('PlatformSetting', platformSettingSchema);