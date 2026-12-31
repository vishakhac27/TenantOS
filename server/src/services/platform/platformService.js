import jwt from 'jsonwebtoken';
import PlatformUser from '../../models/master/PlatformUser.js';
import Tenant from '../../models/master/Tenant.js';
import Plan from '../../models/master/Plan.js';
import Invoice from '../../models/master/Invoice.js';
import AppError from '../../utils/AppError.js';
import { comparePassword } from '../../utils/passwordUtils.js';
import { TENANT_STATUSES, PLANS } from '../../config/tenantRules.js';
import { ensureDefaultPlans } from '../tenant/billingService.js';

export async function loginPlatformAdmin({ email, password }) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const admin = await PlatformUser.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!admin || admin.status !== 'active' || !(await comparePassword(password || '', admin.passwordHash))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Wrong email or password');
  }

  const accessToken = jwt.sign(
    { platformUserId: String(admin._id), scope: 'platform' },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: '2h' }
  );

  return {
    accessToken,
    admin: { id: String(admin._id), name: admin.name, email: admin.email },
  };
}

export async function getPlatformDashboard() {
  await ensureDefaultPlans();

  const [totalTenants, activeTenants, suspendedTenants, paidTenants, revenueAgg, recentTenants] =
    await Promise.all([
      Tenant.countDocuments(),
      Tenant.countDocuments({ status: 'active' }),
      Tenant.countDocuments({ status: 'suspended' }),
      Tenant.countDocuments({ plan: { $ne: 'free' } }),
      Invoice.aggregate([
        { $match: { status: 'paid' } },
        { $group: { _id: null, totalRevenue: { $sum: '$amount' } } },
      ]),
      Tenant.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

  return {
    totals: {
      totalTenants,
      activeTenants,
      suspendedTenants,
      paidSubscriptions: paidTenants,
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
    },
    recentTenants: recentTenants.map((t) => ({
      id: String(t._id),
      name: t.name,
      subdomain: t.subdomain,
      status: t.status,
      plan: t.plan,
      createdAt: t.createdAt,
    })),
  };
}

export async function listAllTenants({ search, status, plan, page = 1, limit = 20 }) {
  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { subdomain: { $regex: search, $options: 'i' } },
      { 'profile.contactEmail': { $regex: search, $options: 'i' } },
    ];
  }
  if (status && TENANT_STATUSES.includes(status)) query.status = status;
  if (plan && PLANS.includes(plan)) query.plan = plan;

  const safeLimit = Math.min(Number(limit) || 20, 100);
  const safePage = Math.max(Number(page) || 1, 1);

  const [tenants, total] = await Promise.all([
    Tenant.find(query)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    Tenant.countDocuments(query),
  ]);

  return {
    tenants: tenants.map((t) => ({
      id: String(t._id),
      name: t.name,
      subdomain: t.subdomain,
      contactEmail: t.profile?.contactEmail || '',
      status: t.status,
      plan: t.plan,
      createdAt: t.createdAt,
    })),
    page: safePage,
    limit: safeLimit,
    total,
  };
}

export async function updateTenantStatus({ tenantId, status }) {
  if (!TENANT_STATUSES.includes(status)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Please check the form', [
      { field: 'status', message: `Status must be one of: ${TENANT_STATUSES.join(', ')}` },
    ]);
  }

  const tenant = await Tenant.findByIdAndUpdate(tenantId, { $set: { status } }, { new: true });
  if (!tenant) throw new AppError(404, 'TENANT_NOT_FOUND', 'Company not found');

  return {
    id: String(tenant._id),
    name: tenant.name,
    subdomain: tenant.subdomain,
    status: tenant.status,
    plan: tenant.plan,
  };
}

export async function listPlans() {
  await ensureDefaultPlans();
  const plans = await Plan.find().sort({ priceMonthly: 1 }).lean();
  return plans.map((p) => ({
    id: String(p._id),
    code: p.code,
    name: p.name,
    priceMonthly: p.priceMonthly,
    maxUsers: p.maxUsers,
    features: p.features || [],
    isActive: p.isActive,
  }));
}

export async function updatePlan({ planId, body }) {
  const allowed = ['name', 'priceMonthly', 'maxUsers', 'features', 'isActive'];
  const updates = {};
  for (const key of allowed) {
    if (body?.[key] !== undefined) updates[key] = body[key];
  }

  const updated = await Plan.findByIdAndUpdate(planId, { $set: updates }, { new: true, runValidators: true });
  if (!updated) throw new AppError(404, 'PLAN_NOT_FOUND', 'Plan not found');

  return {
    id: String(updated._id),
    code: updated.code,
    name: updated.name,
    priceMonthly: updated.priceMonthly,
    maxUsers: updated.maxUsers,
    features: updated.features || [],
    isActive: updated.isActive,
  };
}

export async function listSubscriptionsAndBilling({ page = 1, limit = 20 }) {
  const safeLimit = Math.min(Number(limit) || 20, 100);
  const safePage = Math.max(Number(page) || 1, 1);

  const [invoices, total] = await Promise.all([
    Invoice.find()
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    Invoice.countDocuments(),
  ]);

  return {
    invoices: invoices.map((inv) => ({
      id: String(inv._id),
      tenantId: String(inv.tenantId),
      tenantName: inv.tenantName,
      planCode: inv.planCode,
      planName: inv.planName,
      amount: inv.amount,
      currency: inv.currency,
      status: inv.status,
      periodEnd: inv.periodEnd,
      createdAt: inv.createdAt,
    })),
    page: safePage,
    limit: safeLimit,
    total,
  };
}
