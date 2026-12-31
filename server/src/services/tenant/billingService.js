import Plan from '../../models/master/Plan.js';
import Invoice from '../../models/master/Invoice.js';
import Tenant from '../../models/master/Tenant.js';
import AppError from '../../utils/AppError.js';
import { PLANS } from '../../config/tenantRules.js';

const DEFAULT_PLANS = [
  { code: 'free', name: 'Free', priceMonthly: 0, maxUsers: 10, features: ['Up to 10 members', 'Basic RBAC', 'Standard branding'] },
  { code: 'pro', name: 'Pro', priceMonthly: 29, maxUsers: 50, features: ['Up to 50 members', 'Custom roles', 'White-label logo & colors', 'Feature flags'] },
  { code: 'enterprise', name: 'Enterprise', priceMonthly: 99, maxUsers: 500, features: ['Up to 500 members', 'Full RBAC & audit readiness', 'Priority support'] },
];

export async function ensureDefaultPlans() {
  const count = await Plan.countDocuments();
  if (count === 0) {
    await Plan.insertMany(DEFAULT_PLANS);
  }
}

const formatPlan = (p) => ({
  id: String(p._id),
  code: p.code,
  name: p.name,
  priceMonthly: p.priceMonthly,
  maxUsers: p.maxUsers,
  features: p.features || [],
});

const formatInvoice = (inv) => ({
  id: String(inv._id),
  planCode: inv.planCode,
  planName: inv.planName,
  amount: inv.amount,
  currency: inv.currency,
  status: inv.status,
  periodStart: inv.periodStart,
  periodEnd: inv.periodEnd,
  createdAt: inv.createdAt,
});

export async function getTenantBilling({ db, tenant }) {
  await ensureDefaultPlans();

  const [plans, invoices, activeUsers] = await Promise.all([
    Plan.find({ isActive: true }).sort({ priceMonthly: 1 }).lean(),
    Invoice.find({ tenantId: tenant._id }).sort({ createdAt: -1 }).limit(20).lean(),
    db.model('User').countDocuments({ status: 'active' }),
  ]);

  const currentCode = tenant.plan || 'free';
  const currentPlanDoc = plans.find((p) => p.code === currentCode) || plans[0];

  return {
    currentPlan: formatPlan(currentPlanDoc),
    usage: {
      activeUsers,
      maxUsers: currentPlanDoc.maxUsers,
    },
    availablePlans: plans.map(formatPlan),
    invoices: invoices.map(formatInvoice),
  };
}

export async function changeTenantPlan({ db, tenant, planCode }) {
  const normalized = typeof planCode === 'string' ? planCode.trim().toLowerCase() : '';
  if (!PLANS.includes(normalized)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Please check the form', [
      { field: 'planCode', message: `Plan must be one of: ${PLANS.join(', ')}` },
    ]);
  }

  await ensureDefaultPlans();
  const targetPlan = await Plan.findOne({ code: normalized, isActive: true });
  if (!targetPlan) {
    throw new AppError(404, 'PLAN_NOT_FOUND', 'Selected plan is not available');
  }

  // Prevent downgrading below current active user count
  const activeUsers = await db.model('User').countDocuments({ status: 'active' });
  if (activeUsers > targetPlan.maxUsers) {
    throw new AppError(
      409,
      'PLAN_LIMIT_EXCEEDED',
      `You have ${activeUsers} active users, which exceeds the ${targetPlan.name} limit of ${targetPlan.maxUsers}`
    );
  }

  const updatedTenant = await Tenant.findByIdAndUpdate(
    tenant._id,
    { $set: { plan: targetPlan.code } },
    { new: true }
  );

  // Record a billing invoice when switching to a paid plan (or changing plans)
  if (tenant.plan !== targetPlan.code) {
    const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await Invoice.create({
      tenantId: tenant._id,
      tenantName: tenant.name,
      planCode: targetPlan.code,
      planName: targetPlan.name,
      amount: targetPlan.priceMonthly,
      status: 'paid',
      periodEnd,
    });
  }

  return getTenantBilling({ db, tenant: updatedTenant });
}
