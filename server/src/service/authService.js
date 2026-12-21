
import { getTenantDb } from '../multitenancy/tenantConnection.js';
import { hashPassword } from '../utils/passwordUtils.js';
import { comparePassword } from '../utils/passwordUtils.js';

export async function createAdminUserService(tenant, data) {
  const { name, email, password } = data;

  // Connect to the tenant database
  const tenantDb = getTenantDb(tenant);

  const User = tenantDb.model('User');
  const Role = tenantDb.model('Role');

  // Check whether this email already exists
  const existingUser = await User.findOne({
    email: email.toLowerCase(),
  });

  if (existingUser) {
    throw new Error('USER_ALREADY_EXISTS');
  }

  // Find the default Admin role
  const adminRole = await Role.findOne({ name: 'Admin' });

  if (!adminRole) {
    throw new Error('ADMIN_ROLE_NOT_FOUND');
  }

  // Hash the password
  const passwordHash = await hashPassword(password);

  // Create the admin user
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    roleId: adminRole._id,
    isOwner: true,
    status: 'active',
  });

  return user;
}


export async function loginUserService(tenant, data) {
  const { email, password } = data;

  const tenantDb = getTenantDb(tenant);
  const User = tenantDb.model('User');

  // Find user and include passwordHash
  const user = await User.findOne({
    email: email.toLowerCase(),
  }).select('+passwordHash');

  if (!user) {
    throw new Error('INVALID_CREDENTIALS');
  }

  // Check account status
  if (user.status !== 'active') {
    throw new Error('INVALID_CREDENTIALS');
  }

  // Compare entered password with stored hash
  const isPasswordValid = await comparePassword(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new Error('INVALID_CREDENTIALS');
  }

  return user;
}
