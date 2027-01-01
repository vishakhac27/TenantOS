import 'dotenv/config';
import mongoose from 'mongoose';
import connectMasterDb from '../../config/db.js';
import Tenant from '../../models/master/Tenant.js';
import Subscription from '../../models/master/Subscription.js';
import { DEFAULT_PLAN_CODE } from '../../config/plans.js';
import { seedDefaultPlans, getPlanByCode, listPlans } from '../../services/platform/planService.js';

await connectMasterDb();
await seedDefaultPlans();

const tenants = await Tenant.find().select('plan createdAt').lean();
let created = 0;

for (const tenant of tenants) {
  if (await Subscription.exists({ tenantId: tenant._id })) continue;

  const plan = (await getPlanByCode(tenant.plan)) ?? (await getPlanByCode(DEFAULT_PLAN_CODE));
  await Subscription.create({
    tenantId: tenant._id,
    planCode: plan.code,
    priceMonthly: plan.priceMonthly,
    currency: plan.currency,
    currentPeriodStart: tenant.createdAt,
    currentPeriodEnd: null,
  });
  await Tenant.updateOne({ _id: tenant._id }, { $set: { plan: plan.code } });
  created += 1;
}

console.table((await listPlans()).map(({ code, name, priceMonthly, maxUsers }) => ({ code, name, priceMonthly, maxUsers })));
console.log(`Subscriptions created: ${created}`);

await mongoose.disconnect();