import 'dotenv/config';
import mongoose from 'mongoose';

import connectMasterDb from '../config/db.js';
import Tenant from '../models/master/Tenant.js';
import { initializeTenantRoles } from '../service/tenantService.js';

async function run() {
  try {
    await connectMasterDb();

    const tenant = await Tenant.findOne({ subdomain: 'abcd' });

    if (!tenant) {
      throw new Error('Tenant abcd not found');
    }

    const roles = await initializeTenantRoles(tenant);

    console.log('Roles initialized:', roles);

  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

run();