
import Tenant from '../models/master/Tenant.js';
import { getTenantDb } from '../multitenancy/tenantConnection.js';

// Create a new tenant in the master database
export async function createTenantService(data) {
  const { name, subdomain, contactEmail, profile } = data;

  const tenant = await Tenant.create({
    name,
    subdomain: subdomain.toLowerCase(),
    profile: {
      ...profile,
      contactEmail,
    },
  });

  // Initialize default roles in the tenant database
  await initializeTenantRoles(tenant);

  return tenant;
}

// Find a tenant using its subdomain
export async function getTenantBySubdomainService(subdomain) {
  return Tenant.findOne({
    subdomain: subdomain.toLowerCase(),
  }).lean();
}

// Create default roles for a tenant
export async function initializeTenantRoles(tenant) {
  const tenantDb = getTenantDb(tenant);

  const Role = tenantDb.model('Role');

  const defaultRoles = [
    {
      name: 'Admin',
      permissions: ['*'],
      isSystem: true,
    },
    {
      name: 'Member',
      permissions: [],
      isSystem: true,
    },
  ];

  // Insert roles if they do not already exist
  for (const role of defaultRoles) {
    await Role.updateOne(
      { name: role.name },
      { $setOnInsert: role },
      { upsert: true }
    );
  }

  return Role.find().lean();
}
