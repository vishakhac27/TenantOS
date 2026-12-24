
import {
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
} from '../../services/platform/roleService.js';

// Get all roles
export async function fetchRoles(req, res) {
  try {
    const roles = await getAllRoles(req.db);

    return res.status(200).json({
      success: true,
      data: { roles },
    });
  } catch (error) {
    console.error('Fetch roles error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch roles',
    });
  }
}

// Get role by ID
export async function fetchRole(req, res) {
  try {
    const role = await getRoleById(req.db, req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: { role },
    });
  } catch (error) {
    console.error('Fetch role error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch role',
    });
  }
}

// Create role
export async function addRole(req, res) {
  try {
    const { name, permissions } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Role name is required',
      });
    }

    if (
      permissions !== undefined &&
      (!Array.isArray(permissions) ||
        !permissions.every((permission) => typeof permission === 'string'))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Permissions must be an array of strings',
      });
    }

    const role = await createRole(req.db, {
      name: name.trim(),
      permissions,
    });

    return res.status(201).json({
      success: true,
      data: { role },
    });
  } catch (error) {
    console.error('Create role error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Role name already exists',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create role',
    });
  }
}

// Update role
export async function editRole(req, res) {
  try {
    const { name, permissions } = req.body;

    if (name !== undefined &&
        (typeof name !== 'string' || !name.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Role name must be a non-empty string',
      });
    }

    if (
      permissions !== undefined &&
      (!Array.isArray(permissions) ||
        !permissions.every((permission) => typeof permission === 'string'))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Permissions must be an array of strings',
      });
    }

    const updateData = {};

    if (name !== undefined) updateData.name = name.trim();
    if (permissions !== undefined) updateData.permissions = permissions;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one field to update',
      });
    }

    const role = await updateRole(
      req.db,
      req.params.id,
      updateData
    );

    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found or cannot be modified',
      });
    }

    return res.status(200).json({
      success: true,
      data: { role },
    });
  } catch (error) {
    console.error('Update role error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Role name already exists',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update role',
    });
  }
}

// Delete role
export async function removeRole(req, res) {
  try {
    const role = await deleteRole(req.db, req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found or cannot be deleted',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Role deleted successfully',
    });
  } catch (error) {
    console.error('Delete role error:', error);

    if (error.message === 'ROLE_ASSIGNED_TO_USERS') {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete this role because users are assigned to it',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to delete role',
    });
  }
}
