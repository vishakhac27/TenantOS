import mongoose from 'mongoose';
import Tenant from '../../models/master/Tenant.js';
import AppError from '../../utils/AppError.js';
import { TENANT_STATUSES } from '../../config/tenantRules.js';
import { getTenantDb } from '../../multitenancy/tenantConnection.js';
import { escapeRegex, getPaging } from '../../utils/queryHelpers.js';
import { invalid } from '../../utils/validators.js';
import { toPublicTenant } from '../../utils/dto.js';
import { getSubscriptionDto } from './billingService.js';

const LIST_FIELDS = 'name subdomain status plan profile.contactEmail createdAt';

const toListDto = (tenant) => ({
  id: tenant._id,
  name: tenant.name,
  subdomain: tenant.subdomain,
  status: tenant.status,
  plan: tenant.plan,
  contactEmail: tenant.profile?.contactEmail ?? '',
  createdAt: tenant.createdAt,
});

export async function listTenants(query) {
  const filter = {};

  if (query.status !== undefined) {
    if (!TENANT_STATUSES.includes(query.status)) throw invalid('status', 'Status must be active or suspended');
    filter.status = query.status;
  }
  if (query.plan !== undefined) {
    if (typeof query.plan !== 'string') throw invalid('plan', 'Invalid plan code');
    filter.plan = query.plan.toLowerCase();
  }
  if (typeof query.search === 'string' && query.search.trim()) {
    const pattern = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ name: pattern }, { subdomain: pattern }];
  }

  const { page, limit, skip } = getPaging(query);
  const [tenants, total] = await Promise.all([
    Tenant.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select(LIST_FIELDS).lean(),
    Tenant.countDocuments(filter),
  ]);

  return { tenants: tenants.map(toListDto), page, limit, total };
}

// Company details, its subscription and how many users it has. The company's business data is never read.
export async function getTenantDetails(id) {
  const tenant = mongoose.isValidObjectId(id) ? await Tenant.findById(id).lean() : null;
  if (!tenant) throw new AppError(404, 'TENANT_NOT_FOUND', 'Company not found');

  const db = getTenantDb(tenant);
  const [subscription, users, activeUsers] = await Promise.all([
    getSubscriptionDto(tenant._id),
    db.model('User').countDocuments(),
    db.model('User').countDocuments({ status: 'active' }),
  ]);

  return { tenant: toPublicTenant(tenant), subscription, usage: { users, activeUsers } };
}

export async function setTenantStatus(id, status) {
  if (!TENANT_STATUSES.includes(status)) throw invalid('status', 'Status must be active or suspended');

  const tenant = mongoose.isValidObjectId(id)
    ? await Tenant.findByIdAndUpdate(id, { $set: { status } }, { new: true }).select(LIST_FIELDS).lean()
    : null;
  if (!tenant) throw new AppError(404, 'TENANT_NOT_FOUND', 'Company not found');

  return toListDto(tenant);
}