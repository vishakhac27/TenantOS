import Tenant from '../../models/master/Tenant.js';
import AppError from '../../utils/AppError.js';
import { COMPANY_NAME, COMPANY_SIZES } from '../../config/tenantRules.js';

const PLAN_DETAILS = {
  free: { code: 'free', name: 'Free', maxUsers: 10 },
  pro: { code: 'pro', name: 'Pro', maxUsers: 50 },
  enterprise: { code: 'enterprise', name: 'Enterprise', maxUsers: 500 },
};

export function formatTenantSettings(tenant) {
  return {
    id: String(tenant._id),
    name: tenant.name,
    subdomain: tenant.subdomain,
    status: tenant.status,
    plan: tenant.plan || 'free',
    profile: tenant.profile || {},
    branding: {
      logoUrl: tenant.branding?.logoUrl || '',
      primaryColor: tenant.branding?.primaryColor || '#2563eb',
      secondaryColor: tenant.branding?.secondaryColor || '#1e293b',
    },
    createdAt: tenant.createdAt,
  };
}

export async function updateCompanySettings({ tenantId, body }) {
  const { name, profile } = body || {};
  const updates = {};
  const details = [];

  if (name !== undefined) {
    const trimmed = String(name).trim();
    if (trimmed.length < COMPANY_NAME.min || trimmed.length > COMPANY_NAME.max) {
      details.push({
        field: 'name',
        message: `Company name must be ${COMPANY_NAME.min} to ${COMPANY_NAME.max} characters`,
      });
    } else {
      updates.name = trimmed;
    }
  }

  if (profile && typeof profile === 'object') {
    if (profile.size !== undefined && profile.size !== '' && !COMPANY_SIZES.includes(profile.size)) {
      details.push({ field: 'profile.size', message: 'Invalid company size' });
    }
    const allowed = ['contactEmail', 'phone', 'website', 'industry', 'size', 'country', 'timezone', 'address'];
    for (const key of allowed) {
      if (profile[key] !== undefined) {
        updates[`profile.${key}`] = profile[key];
      }
    }
  }

  if (details.length) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Please check the form', details);
  }

  const updated = await Tenant.findByIdAndUpdate(
    tenantId,
    { $set: updates },
    { new: true, runValidators: true }
  );

  return formatTenantSettings(updated);
}

export async function getDashboardSummary({ db, tenant }) {
  const [activeUsers, pendingInvitations, totalRoles, activeProjects] = await Promise.all([
    db.model('User').countDocuments({ status: 'active' }),
    db.model('Invitation').countDocuments({ status: 'pending' }),
    db.model('Role').countDocuments(),
    db.model('Project').countDocuments({ status: 'active' }),
  ]);

  const planCode = tenant.plan || 'free';
  return {
    totals: {
      activeUsers,
      pendingInvitations,
      totalRoles,
      activeProjects,
    },
    plan: PLAN_DETAILS[planCode] || PLAN_DETAILS.free,
  };
}
