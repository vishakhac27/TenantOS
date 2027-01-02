import mongoose from 'mongoose';

const { Schema } = mongoose;

const invoiceSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    number: { type: String, required: true, unique: true }, // for example INV-2027-00001
    planCode: { type: String, required: true },
    description: { type: String, default: '' },
    amount: { type: Number, required: true, min: 0, validate: { validator: Number.isInteger, message: 'Must be a whole number' } },
    currency: { type: String, required: true },
    status: { type: String, enum: ['open', 'paid', 'void'], default: 'open' },
    issuedAt: { type: Date, required: true },
    dueAt: { type: Date, required: true },
    paidAt: { type: Date, default: null },
    periodStart: { type: Date },
    periodEnd: { type: Date },
  },
  { timestamps: true }
);

invoiceSchema.index({ tenantId: 1, issuedAt: -1 });
invoiceSchema.index({ status: 1, issuedAt: -1 });
invoiceSchema.index({ status: 1, dueAt: 1 }); // finding overdue invoices

export default mongoose.model('Invoice', invoiceSchema);