import Tenant from '../../models/master/Tenant.js';
import { registerCompany } from '../../services/platform/tenantService.js';
import { toPublicTenant, toTenantSummary, toUserDto } from '../../utils/dto.js';
import { SUBDOMAIN_PATTERN, RESERVED_SUBDOMAINS } from '../../config/tenantRules.js';

function validateAdmin(admin) {
  if (!admin || typeof admin !== 'object') {
    return [{ field: 'admin', message: 'Admin details are required' }];
  }
  const errors = [];
  const { name, email, password } = admin;

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60) {
    errors.push({ field: 'admin.name', message: 'Name must be 2 to 60 characters' });
  }
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    errors.push({ field: 'admin.email', message: 'Enter a valid email' });
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    errors.push({ field: 'admin.password', message: 'Password must be 8 to 72 characters' });
  }
  return errors;
}

export async function createTenant(req, res) {
  // Fields are picked one by one, so the form can never set status, plan or dbName
  const { name, subdomain, profile, admin } = req.body ?? {};

  const adminErrors = validateAdmin(admin);
  if (adminErrors.length) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Please check the form', details: adminErrors },
    });
  }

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
        return res.status(201).json({
      success: true,
      data: { tenant: toPublicTenant(result.tenant), admin: toUserDto(result.admin, 'Admin') },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        error: { code: 'SUBDOMAIN_TAKEN', message: 'This subdomain is already taken' },
      });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please check the form',
          details: Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
        },
      });
    }
    console.error(err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } });
  }
}

export async function getTenantBySubdomain(req, res) {
  const tenant = await Tenant.findOne({ subdomain: req.params.subdomain.toLowerCase() }).lean();
  if (!tenant) {
    return res.status(404).json({
      success: false,
      error: { code: 'TENANT_NOT_FOUND', message: 'No company with this subdomain' },
    });
  }
    return res.json({ success: true, data: { tenant: toTenantSummary(tenant) } });
}

export async function checkSubdomain(req, res) {
  try {
    const name = typeof req.query.name === 'string' ? req.query.name.trim().toLowerCase() : '';

    if (!SUBDOMAIN_PATTERN.test(name)) {
      return res.json({ success: true, data: { available: false, reason: 'INVALID_FORMAT' } });
    }
    if (RESERVED_SUBDOMAINS.includes(name)) {
      return res.json({ success: true, data: { available: false, reason: 'RESERVED' } });
    }

    const taken = await Tenant.exists({ subdomain: name }); // uses the unique index, so it is fast
    return res.json({ success: true, data: { available: !taken, reason: taken ? 'TAKEN' : null } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } });
  }
}