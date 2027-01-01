import Tenant from '../../models/master/Tenant.js';
import { registerCompany } from '../../services/platform/tenantService.js';
import AppError from '../../utils/AppError.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { validateAdmin } from '../../utils/validators.js';
import { toPublicTenant, toTenantSummary, toUserDto } from '../../utils/dto.js';
import { SUBDOMAIN_PATTERN, RESERVED_SUBDOMAINS } from '../../config/tenantRules.js';

// Used by the public sign-up page, and by the Super Admin panel to register a company
export const createTenant = asyncHandler(async (req, res) => {
  const { name, subdomain, profile, admin } = req.body ?? {};

  const details = validateAdmin(admin);
  if (details.length) throw new AppError(400, 'VALIDATION_ERROR', 'Please check the form', details);

  try {
    const result = await registerCompany({
      name,
      subdomain,
      profile,
      admin: {
        name: admin.name.trim(),
        email: admin.email.trim().toLowerCase(),
        password: admin.password,
      },
    });
    res.status(201).json({
      success: true,
      data: { tenant: toPublicTenant(result.tenant), admin: toUserDto(result.admin, 'Admin') },
    });
  } catch (err) {
    if (err.code === 11000) throw new AppError(409, 'SUBDOMAIN_TAKEN', 'This subdomain is already taken');
    throw err;
  }
});

export const getTenantBySubdomain = asyncHandler(async (req, res) => {
  const tenant = await Tenant.findOne({ subdomain: req.params.subdomain.toLowerCase() }).lean();
  if (!tenant) throw new AppError(404, 'TENANT_NOT_FOUND', 'No company with this subdomain');
  res.json({ success: true, data: { tenant: toTenantSummary(tenant) } });
});

export const checkSubdomain = asyncHandler(async (req, res) => {
  const name = typeof req.query.name === 'string' ? req.query.name.trim().toLowerCase() : '';

  if (!SUBDOMAIN_PATTERN.test(name)) {
    return res.json({ success: true, data: { available: false, reason: 'INVALID_FORMAT' } });
  }
  if (RESERVED_SUBDOMAINS.includes(name)) {
    return res.json({ success: true, data: { available: false, reason: 'RESERVED' } });
  }

  const taken = await Tenant.exists({ subdomain: name }); // uses the unique index, so it is fast
  return res.json({ success: true, data: { available: !taken, reason: taken ? 'TAKEN' : null } });
});