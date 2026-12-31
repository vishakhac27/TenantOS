import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    tenantName: { type: String, required: true },
    planCode: { type: String, required: true },
    planName: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    status: { type: String, enum: ['paid', 'pending', 'failed'], default: 'paid' },
    periodStart: { type: Date, default: Date.now },
    periodEnd: { type: Date, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Invoice', invoiceSchema);
