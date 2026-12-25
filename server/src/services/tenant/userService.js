import mongoose from 'mongoose';
import AppError from '../../utils/AppError.js';

const STATUSES = ['active', 'disabled'];

const invalid = (field, message) => new AppError(400, 'VALIDATION_ERROR', 'Please check the form', [{ field, message }]);
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isSubset = (needed, available) => needed.every((permission) => available.includes(permission));

async function roleNames(db) {
  const roles = await db.model('Role').find().select('name').lean();
  return new Map(roles.map((role) => [String(role._id), role.name]));
}

const toDto = (user, names) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  roleId: user.roleId,
  roleName: names.get(String(user.roleId)) ?? '',
  isOwner: user.isOwner,
  status: user.status,
  createdAt: user.createdAt,
});

async function findUser(db, id) {
  const user = mongoose.isValidObjectId(id) ? await db.model('User').findById(id) : null;
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  return user;
}

export async function listUsers(db, query) {
  const filter = {};

  if (query.status !== undefined) {
    if (!STATUSES.includes(query.status)) throw invalid('status', 'Status must be active or disabled');
    filter.status = query.status;
  }
  if (query.roleId !== undefined) {
    if (!mongoose.isValidObjectId(query.roleId)) throw invalid('roleId', 'Invalid role id');
    filter.roleId = query.roleId;
  }
  if (typeof query.search === 'string' && query.search.trim()) {
    const pattern = new RegExp(escapeRegex(query.search.trim()), 'i'); // fine for a company's member count
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  const page = Math.max(parseInt(query.page, 10) || 1, 1);

  const User = db.model('User');
  const [users, total, names] = await Promise.all([
    User.find(filter).sort({ isOwner: -1, name: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(filter),
    roleNames(db),
  ]);

  return { users: users.map((user) => toDto(user, names)), page, limit, total };
}

export async function getUser(db, id) {
  const user = await findUser(db, id);
  return toDto(user, await roleNames(db));
}

// actor = { user, role }: the logged-in user who makes the change
export async function updateUser(db, actor, id, body) {
  const { roleId, status } = body;

  if (roleId === undefined && status === undefined) throw invalid('roleId', 'Send a roleId or a status to change');
  if (status !== undefined && !STATUSES.includes(status)) throw invalid('status', 'Status must be active or disabled');

  const user = await findUser(db, id);

  if (String(user._id) === String(actor.user._id)) {
    throw new AppError(403, 'SELF_CHANGE', 'You cannot change your own role or status');
  }
  if (user.isOwner) throw new AppError(403, 'OWNER_PROTECTED', 'The company owner cannot be changed');

  const Role = db.model('Role');

  // Someone whose role has more permissions than yours is out of your reach
  const currentRole = await Role.findById(user.roleId).select('permissions').lean();
  if (currentRole && !isSubset(currentRole.permissions, actor.role.permissions)) {
    throw new AppError(403, 'FORBIDDEN', 'You cannot change a user who has more permissions than you');
  }

  if (roleId !== undefined) {
    const newRole = mongoose.isValidObjectId(roleId) ? await Role.findById(roleId).select('permissions').lean() : null;
    if (!newRole) throw invalid('roleId', 'Role not found');

    if (!isSubset(newRole.permissions, actor.role.permissions)) {
      throw new AppError(403, 'FORBIDDEN', 'You cannot assign a role that has more permissions than you');
    }
    user.roleId = newRole._id;
  }
  if (status !== undefined) user.status = status;

  await user.save();

  // A disabled user must not be able to get new tokens
  if (user.status === 'disabled') await db.model('RefreshToken').deleteMany({ userId: user._id });

  return toDto(user, await roleNames(db));
}