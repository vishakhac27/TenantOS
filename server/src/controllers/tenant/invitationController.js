import * as invitationService from '../../services/tenant/invitationService.js';

export async function list(req, res) {
  res.json({ success: true, data: { invitations: await invitationService.listInvitations(req.db) } });
}

export async function create(req, res) {
  const actor = { user: req.user, role: req.role };
  const invitation = await invitationService.createInvitation(req.db, req.tenant, actor, req.body ?? {});
  res.status(201).json({ success: true, data: { invitation } });
}

export async function remove(req, res) {
  await invitationService.deleteInvitation(req.db, req.params.id);
  res.json({ success: true, data: { message: 'Invitation deleted' } });
}

export async function verify(req, res) {
  const invitation = await invitationService.verifyInvitation(req.db, req.tenant, req.body?.token);
  res.json({ success: true, data: { invitation } });
}

export async function accept(req, res) {
  const user = await invitationService.acceptInvitation(req.db, req.body ?? {});
  res.status(201).json({ success: true, data: { user } });
}