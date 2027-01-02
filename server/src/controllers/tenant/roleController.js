import * as roleService from '../../services/tenant/roleService.js';

export async function list(req, res) {
    const roles = await roleService.listRoles(req.db);
    res.json({ success: true, data: { roles } });
}

export async function getById(req, res) {
    const role = await roleService.getRoleById(req.db, req.params.id);
    res.json({ success: true, data: { role } });
}

export async function create(req, res) {
    const role = await roleService.createRole(req.db, req.body || {});
    res.status(201).json({ success: true, data: { role } });
}

export async function update(req, res) {
    const role = await roleService.updateRole(
        req.db,
        req.params.id,
        req.body || {}
    );
    res.json({ success: true, data: { role } });
}

export async function remove(req, res) {
    await roleService.deleteRole(req.db, req.params.id);
    res.json({ success: true, data: { message: 'Role deleted' } });
}