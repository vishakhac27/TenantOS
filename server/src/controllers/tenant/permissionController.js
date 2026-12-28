import { groupedPermissions } from '../../config/permissions.js';

export function listPermissions(req, res) {
  res.json({ success: true, data: { permissions: groupedPermissions() } });
}