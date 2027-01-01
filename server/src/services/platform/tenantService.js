import Tenant from '../../models/master/Tenant.js';
import Subscription from '../../models/master/Subscription.js';
import { getTenantDb } from '../../multitenancy/tenantConnection.js';
import { DEFAULT_ROLES } from '../../config/permissions.js';
import { hashPassword } from '../../utils/passwordUtils.js';
import { createInitialSubscription } from './billingService.js';

export async function registerCompany({ name, subdomain, profile, admin }) {
  // 1. Save the company record. The unique index rejects a subdomain that is taken.
  const tenant = await Tenant.create({
    name,
    subdomain,
    profile: { ...profile, contactEmail: admin.email },
  });

  let db;
  try {
    // 2. Open the company database and create its collections and indexes
    db = getTenantDb(tenant);
    await Promise.all(Object.values(db.models).map((model) => model.init()));

    // 3. The default roles (this first write is what makes the database appear in Atlas)
    const roles = await db.model('Role').create(DEFAULT_ROLES);
    const adminRole = roles.find((role) => role.name === 'Admin');

    // 4. The first admin user
    const user = await db.model('User').create({
      name: admin.name,
      email: admin.email,
      passwordHash: await hashPassword(admin.password),
      roleId: adminRole._id,
      isOwner: true,
    });

    // 5. The subscription on the default plan
    await createInitialSubscription(tenant);

    return { tenant, admin: user };
  } catch (err) {
    // Rollback: leave nothing half-created
    await db?.dropDatabase().catch(() => {});
    await Subscription.deleteOne({ tenantId: tenant._id }).catch(() => {});
    await Tenant.deleteOne({ _id: tenant._id }).catch(() => {});
    throw err;
  }
}