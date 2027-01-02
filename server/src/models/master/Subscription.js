import mongoose from 'mongoose';

const { Schema } = mongoose;

// One subscription per company. Its status is worked out when it is read:
// "past_due" when the company has an open invoice past its due date, otherwise "active".
const subscriptionSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, unique: true },
    planCode: { type: String, required: true },
    priceMonthly: { type: Number, required: true, min: 0 }, // the price when the plan was assigned
    currency: { type: String, required: true },
    currentPeriodStart: { type: Date, required: true },
    currentPeriodEnd: { type: Date, default: null }, // null for a free plan
  },
  { timestamps: true }
);

subscriptionSchema.index({ planCode: 1 });

export default mongoose.model('Subscription', subscriptionSchema);