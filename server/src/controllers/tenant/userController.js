import * as userService from '../../services/tenant/userService.js';

export async function list(req, res) {
  res.json({ success: true, data: await userService.listUsers(req.db, req.query) });
}

export async function getOne(req, res) {
  res.json({ success: true, data: { user: await userService.getUser(req.db, req.params.id) } });
}

export async function update(req, res) {
  const actor = { user: req.user, role: req.role };
  const user = await userService.updateUser(req.db, actor, req.params.id, req.body ?? {});
  res.json({ success: true, data: { user } });
}