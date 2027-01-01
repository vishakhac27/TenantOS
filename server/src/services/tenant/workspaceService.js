import Tenant from '../../models/master/Tenant.js';
import { COMPANY_NAME, COMPANY_SIZES } from '../../config/tenantRules.js';
import { getPlanByCode } from '../platform/planService.js';
import { EMAIL_PATTERN, invalid, cleanText } from '../../utils/validators.js';

const ADDRESS_FIELDS = { line1: 120, line2: 120, city: 60, state: 60, postalCode: 20 };

// Every editable profile field and how it is cleaned. Anything not listed here is ignored.
// Returning undefined means "remove this field".
const PROFILE_FIELDS = {
  contactEmail: (value) => {
    const email = cleanText(value, 'profile.contactEmail', { min: 1, max: 120 }).toLowerCase();
    if (!EMAIL_PATTERN.test(email)) throw invalid('profile.contactEmail', 'Enter a valid email');
    return email;
  },
  phone: (value) => cleanText(value, 'profile.phone', { max: 30 }),
  website: (value) => cleanText(value, 'profile.website', { max: 200 }),
  industry: (value) => cleanText(value, 'profile.industry', { max: 60 }),
  size: (value) => {
    if (value === '' || value === null) return undefined;
    if (!COMPANY_SIZES.includes(value)) throw invalid('profile.size', 'Invalid company size');
    return value;
  },
  country: (value) => {
    const code = cleanText(value, 'profile.country', { max: 2 }).toUpperCase();
    if (code && code.length !== 2) throw invalid('profile.country', 'Use a 2-letter country code');
    return code;
  },
  timezone: (value) => cleanText(value, 'profile.timezone', { max: 60 }) || 'UTC',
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

export async function getCompanySettings(tenantId) {
  const tenant = await Tenant.findById(tenantId).lean(); // req.tenant does not carry the profile
  return formatTenantSettings(tenant);
}

export async function updateCompanySettings({ tenantId, body }) {
  const { name, profile } = body ?? {};
  const set = {};
  const unset = {};

  if (name !== undefined) {
    set.name = cleanText(name, 'name', { min: COMPANY_NAME.min, max: COMPANY_NAME.max });
  }

  if (profile !== undefined) {
    if (typeof profile !== 'object' || profile === null || Array.isArray(profile)) {
      throw invalid('profile', 'Must be an object');
    }
    for (const [key, clean] of Object.entries(PROFILE_FIELDS)) {
      if (profile[key] === undefined) continue;
      const value = clean(profile[key]);
      if (value === undefined) unset[`profile.${key}`] = '';
      else set[`profile.${key}`] = value;
    }
    if (profile.address !== undefined) {
      if (typeof profile.address !== 'object' || profile.address === null || Array.isArray(profile.address)) {
        throw invalid('profile.address', 'Must be an object');
      }
      for (const [key, max] of Object.entries(ADDRESS_FIELDS)) {
        if (profile.address[key] !== undefined) {
          set[`profile.address.${key}`] = cleanText(profile.address[key], `profile.address.${key}`, { max });
        }
      }
    }
  }

  const update = {};
  if (Object.keys(set).length) update.$set = set;
  if (Object.keys(unset).length) update.$unset = unset;
  if (!Object.keys(update).length) throw invalid('name', 'Send at least one field to change');

  const updated = await Tenant.findByIdAndUpdate(tenantId, update, { new: true, runValidators: true }).lean();
  return formatTenantSettings(updated);
}

// A number is shown only if the user may read what it counts, otherwise it is null
export async function getDashboardSummary({ db, tenant, permissions }) {
  const allowed = (permission) => permissions.includes(permission);
  const count = (permission, query) => (allowed(permission) ? query() : Promise.resolve(null));

  const [activeUsers, pendingInvitations, totalRoles, activeProjects, plan] = await Promise.all([
    count('member:read', () => db.model('User').countDocuments({ status: 'active' })),
    count('member:invite', () =>
      db.model('Invitation').countDocuments({ acceptedAt: null, expiresAt: { $gt: new Date() } })
    ),
    count('role:read', () => db.model('Role').countDocuments()),
    count('project:read', () => db.model('Project').countDocuments({ status: 'active' })),
    count('billing:read', () => getPlanByCode(tenant.plan)), // members have no billing access
  ]);

  return {
    totals: { activeUsers, pendingInvitations, totalRoles, activeProjects },
    plan: plan ? { code: plan.code, name: plan.name, maxUsers: plan.maxUsers } : null,
  };
}