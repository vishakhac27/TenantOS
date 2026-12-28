import Tenant from '../models/master/Tenant.js';
import { SUBDOMAIN_PATTERN } from '../config/tenantRules.js';


const notFound = { status: 404, code: 'TENANT_NOT_FOUND', message: 'No company with this address' };

export function extractSubdomain(req) {
  const base = process.env.BASE_DOMAIN || 'localhost';
  const host = req.hostname;
 
  console.log('Hostname:', host);
  console.log('Tenant header:', req.get('x-tenant-subdomain'));
  console.log('NODE_ENV:', process.env.NODE_ENV); // it will be the subdomain in production, but localhost in development)
  console.log('Hostname:', req.hostname);
  console.log('Tenant header:', req.get('x-tenant-subdomain'));
  console.log('NODE_ENV:', process.env.NODE_ENV);
  
  if (host.endsWith(`.${base}`)) {
    const sub = host.slice(0, -(base.length + 1));
    if (!sub.includes('.')) return sub;
  }

  // here we are in development, so we can use the x-tenant-subdomain header to simulate a subdomain
  if (process.env.NODE_ENV !== 'production') return req.get('x-tenant-subdomain');
  return null;
}

// Returns { tenant } or { failure }
export async function resolveTenantFromRequest(req) {
  const subdomain = String(extractSubdomain(req) || '').toLowerCase();

  if (!subdomain) return { failure: { status: 400, code: 'NO_TENANT', message: 'No company found in the address' } };
  if (!SUBDOMAIN_PATTERN.test(subdomain)) return { failure: notFound };

  // A cache will be added here later, before this database lookup
  const tenant = await Tenant.findOne({ subdomain })
    .select('name subdomain dbName status plan branding features')
    .lean();

  if (!tenant) return { failure: notFound };
  if (tenant.status !== 'active') {
    return { failure: { status: 403, code: 'TENANT_SUSPENDED', message: 'This company is suspended' } };
  }
  return { tenant };
}