import 'dotenv/config';
import mongoose from 'mongoose';
import connectMasterDb from '../../config/db.js';
import Tenant from '../../models/master/Tenant.js';
import { getTenantDb } from '../../multitenancy/tenantConnection.js';
import { ALL_PERMISSIONS } from '../../config/permissions.js';

await connectMasterDb();

const tenants = await Tenant.find().select('dbName subdomain').lean();

for (const tenant of tenants) {
  const db = getTenantDb(tenant);
  const result = await db.model('Role').updateOne(
    { name: 'Admin', isSystem: true },
    { $addToSet: { permissions: { $each: ALL_PERMISSIONS } } }
  );
  console.log(tenant.subdomain, result.modifiedCount ? 'updated' : 'no change');
}

await mongoose.disconnect();