import mongoose from 'mongoose';
import { ALL_PERMISSIONS } from '../../config/permissions.js';
import AppError from '../../utils/AppError.js';

const NAME = { min: 2, max: 40 };

const invalid = (field, message) => new AppError(400, 'VALIDATION_ERROR', 'Please check the form', [{ field, message }]);

function cleanName(name) {
    const value = typeof name === 'string' ? name.trim() : '';
    if (value.length < NAME.min || value.length > NAME.max) {
        throw invalid('name', `Name must be ${NAME.min} to ${NAME.max} characters`);
    }
    return value;
}

function cleanPermissions(permissions) {
    if (!Array.isArray(permissions)) throw invalid('permissions', 'Permissions must be a list');
    const unique = [...new Set(permissions)];
    const unknown = unique.filter((permission) => !ALL_PERMISSIONS.includes(permission));
    if (unknown.length) throw invalid('permissions', `Unknown permissions: ${unknown.join(', ')}`);
    return unique;
}

async function findRole(db, id) {
    const role = mongoose.isValidObjectId(id) ? await db.model('Role').findById(id) : null;
    if (!role) throw new AppError(404, 'ROLE_NOT_FOUND', 'Role not found');
    return role;
}

const isAdminRole = (role) => role.isSystem && role.name === 'Admin';

// Names are unique ignoring upper and lower case
async function assertNameFree(db, name, exceptId) {
    const filter = { name };
    if (exceptId) filter._id = { $ne: exceptId };
    const clash = await db.model('Role').findOne(filter).collation({ locale: 'en', strength: 2 }).lean();
    if (clash) throw new AppError(409, 'ROLE_EXISTS', 'A role with this name already exists');
}

const toDto = (role, userCount = 0) => ({
    id: role._id,
    name: role.name,
    permissions: role.permissions,
    isSystem: role.isSystem,
    userCount,
});

export async function listRoles(db) {
    const [roles, counts] = await Promise.all([
        db.model('Role').find().sort({ isSystem: -1, name: 1 }).lean(),
        db.model('User').aggregate([{ $group: { _id: '$roleId', count: { $sum: 1 } } }]),
    ]);
    const countByRole = new Map(counts.map((item) => [String(item._id), item.count]));
    return roles.map((role) => toDto(role, countByRole.get(String(role._id)) || 0));
}

export async function createRole(db, { name, permissions }) {
    const cleanedName = cleanName(name);
    const cleanedPermissions = cleanPermissions(permissions || []);
    await assertNameFree(db, cleanedName);

    try {
        const role = await db.model('Role').create({ name: cleanedName, permissions: cleanedPermissions, isSystem: false });
        return toDto(role);
    } catch (err) {
        if (err.code === 11000) throw new AppError(409, 'ROLE_EXISTS', 'A role with this name already exists');
        throw err;
    }
}

export async function updateRole(db, id, { name, permissions }) {
    const role = await findRole(db, id);

    if (isAdminRole(role)) throw new AppError(403, 'SYSTEM_ROLE', 'The Admin role cannot be changed');
    if (name === undefined && permissions === undefined) throw invalid('name', 'Send a name or permissions to change');

    if (name !== undefined) {
        const cleanedName = cleanName(name);
        if (role.isSystem && cleanedName !== role.name) {
            throw new AppError(403, 'SYSTEM_ROLE', 'System roles cannot be renamed');
        }
        if (cleanedName !== role.name) await assertNameFree(db, cleanedName, role._id);
        role.name = cleanedName;
    }
    if (permissions !== undefined) role.permissions = cleanPermissions(permissions);

    await role.save();
    const userCount = await db.model('User').countDocuments({ roleId: role._id });
    return toDto(role, userCount);
}

export async function deleteRole(db, id) {
    const role = await findRole(db, id);

    if (role.isSystem) throw new AppError(403, 'SYSTEM_ROLE', 'System roles cannot be deleted');

    const userCount = await db.model('User').countDocuments({ roleId: role._id });
    if (userCount > 0) {
        throw new AppError(409, 'ROLE_IN_USE', `This role is assigned to ${userCount} user(s). Move them to another role first.`);
    }
    await role.deleteOne();
}
export async function getRoleById(db, id) {
    const role = await findRole(db, id);

    const userCount = await db.model('User').countDocuments({
        roleId: role._id,
    });

    return toDto(role, userCount);
}