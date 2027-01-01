import 'dotenv/config';
import mongoose from 'mongoose';
import connectMasterDb from '../../config/db.js';
import Tenant from '../../models/master/Tenant.js';
import { getTenantDb } from '../../multitenancy/tenantConnection.js';
import { ALL_PERMISSIONS } from '../../config/permissions.js';

await connectMasterDb();

const tenants = await Tenant.find().select('dbName subdomain').lean();

for (const tenant of tenants) {
  const Role = getTenantDb(tenant).model('Role');

  // 1. Remove permissions that do not exist any more
  const cleaned = await Role.updateMany({}, { $pull: { permissions: { $nin: ALL_PERMISSIONS } } });

  // 2. The Admin role always has every permission
  const admin = await Role.updateOne({ name: 'Admin', isSystem: true }, { $set: { permissions: ALL_PERMISSIONS } });

  console.log(tenant.subdomain, `roles cleaned: ${cleaned.modifiedCount}, admin updated: ${admin.modifiedCount}`);
}

await mongoose.disconnect();