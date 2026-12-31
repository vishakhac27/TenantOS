import 'dotenv/config';
import mongoose from 'mongoose';
import PlatformUser from '../models/master/PlatformUser.js';
import { hashPassword } from '../utils/passwordUtils.js';

const email = process.env.PLATFORM_ADMIN_EMAIL || 'sadmin@tenantos.com';
const password = process.env.PLATFORM_ADMIN_PASSWORD || 'sadmin@123';
const name = process.env.PLATFORM_ADMIN_NAME || 'System Administrator';

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await PlatformUser.findOne({ email });
  if (existing) {
    console.log(`Platform admin already exists: ${email}`);
  } else {
    const passwordHash = await hashPassword(password);
    await PlatformUser.create({ name, email, passwordHash });
    console.log(`Created platform admin: ${email} / ${password}`);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
