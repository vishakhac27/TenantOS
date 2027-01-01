import mongoose from 'mongoose';

const { Schema } = mongoose;

const paymentSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice', required: true, unique: true }, // one payment per invoice
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, required: true },
    method: { type: String, enum: ['card', 'bank_transfer', 'cash', 'other'], required: true },
    reference: { type: String, trim: true, maxlength: 120, default: '' },
    paidAt: { type: Date, required: true },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'PlatformUser', required: true },
  },
  { timestamps: true }
);

paymentSchema.index({ tenantId: 1, paidAt: -1 });
paymentSchema.index({ paidAt: -1 });

export default mongoose.model('Payment', paymentSchema);