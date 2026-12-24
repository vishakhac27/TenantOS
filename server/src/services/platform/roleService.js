
// Get all roles
export async function getAllRoles(db) {
  const Role = db.model('Role');
  return Role.find().sort({ createdAt: -1 });
}

// Get role by ID
export async function getRoleById(db, roleId) {
  const Role = db.model('Role');
  return Role.findById(roleId);
}

// Create role
export async function createRole(db, data) {
  const Role = db.model('Role');

  return Role.create({
    name: data.name,
    permissions: data.permissions || [],
    isSystem: false,
  });
}

// Update role
export async function updateRole(db, roleId, data) {
  const Role = db.model('Role');

  return Role.findOneAndUpdate(
    {
      _id: roleId,
      isSystem: false,
    },
    {
      $set: {
        name: data.name,
        permissions: data.permissions,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );
}

// Delete role
export async function deleteRole(db, roleId) {
  const Role = db.model('Role');
  const User = db.model('User');

  // Find only custom roles
  const role = await Role.findOne({
    _id: roleId,
    isSystem: false,
  });

  if (!role) return null;

  // Check whether users are assigned to this role
  const assignedUsers = await User.countDocuments({
    roleId: roleId,
  });

  if (assignedUsers > 0) {
    throw new Error('ROLE_ASSIGNED_TO_USERS');
  }

  await Role.deleteOne({ _id: roleId });

  return role;
}
