import 'dotenv/config';
import mongoose from 'mongoose';
import connectMasterDb from '../../config/db.js';
import PlatformUser from '../../models/master/PlatformUser.js';
import { hashPassword } from '../../utils/passwordUtils.js';

const { SUPER_ADMIN_NAME = 'System Administrator', SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD } = process.env;

if (!SUPER_ADMIN_EMAIL || !SUPER_ADMIN_PASSWORD || SUPER_ADMIN_PASSWORD.length < 8) {
  console.error('Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD (at least 8 characters) in .env');
  process.exit(1);
}

await connectMasterDb();

const email = SUPER_ADMIN_EMAIL.trim().toLowerCase();

if (await PlatformUser.exists({ email })) {
  console.log(`A platform user with ${email} already exists`);
} else {
  await PlatformUser.create({
    name: SUPER_ADMIN_NAME,
    email,
    passwordHash: await hashPassword(SUPER_ADMIN_PASSWORD),
  });
  console.log(`Super admin created: ${email}`);
}

await mongoose.disconnect();