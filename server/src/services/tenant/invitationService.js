import mongoose from 'mongoose';
import AppError from '../../utils/AppError.js';
import { createOpaqueToken, hashToken } from '../../utils/generateToken.js';
import { hashPassword } from '../../utils/passwordUtils.js';
import { sendEmail } from '../emailService.js';

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

const invalid = (field, message) => new AppError(400, 'VALIDATION_ERROR', 'Please check the form', [{ field, message }]);
const invalidInvitation = () => new AppError(400, 'INVALID_INVITATION', 'This invitation is invalid or has expired');
const isSubset = (needed, available) => needed.every((permission) => available.includes(permission));
const inviteDays = () => Number(process.env.INVITE_DAYS) || 7;

function inviteLink(tenant, token) {
  const base = (process.env.APP_URL_TEMPLATE || 'http://{subdomain}.localhost:5173').replace('{subdomain}', tenant.subdomain);
  return `${base}/accept-invite?token=${token}`;
}

const statusOf = (invitation) =>
  invitation.acceptedAt ? 'accepted' : invitation.expiresAt <= new Date() ? 'expired' : 'pending';

const toDto = (invitation, roleName) => ({
  id: invitation._id,
  email: invitation.email,
  roleId: invitation.roleId,
  roleName,
  status: statusOf(invitation),
  expiresAt: invitation.expiresAt,
  createdAt: invitation.createdAt,
});

// Finds an invitation that can still be used, or throws the same error for every failure
async function findUsable(db, token) {
  if (typeof token !== 'string' || !token) throw invalidInvitation();
  const invitation = await db.model('Invitation').findOne({ tokenHash: hashToken(token) });
  if (!invitation || invitation.acceptedAt || invitation.expiresAt <= new Date()) throw invalidInvitation();
  return invitation;
}

// actor = { user, role }: the logged-in user who invites
export async function createInvitation(db, tenant, actor, { email, roleId }) {
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!EMAIL_PATTERN.test(cleanEmail)) throw invalid('email', 'Enter a valid email');

  const role = mongoose.isValidObjectId(roleId)
    ? await db.model('Role').findById(roleId).select('name permissions').lean()
    : null;
  if (!role) throw invalid('roleId', 'Role not found');

  if (!isSubset(role.permissions, actor.role.permissions)) {
    throw new AppError(403, 'FORBIDDEN', 'You cannot invite someone with a role that has more permissions than you');
  }
  if (await db.model('User').exists({ email: cleanEmail })) {
    throw new AppError(409, 'USER_EXISTS', 'A user with this email already exists');
  }

  const Invitation = db.model('Invitation');
  await Invitation.deleteMany({ email: cleanEmail, acceptedAt: null }); // a new invitation replaces the old one

  const { token, tokenHash } = createOpaqueToken();
  const invitation = await Invitation.create({
    email: cleanEmail,
    roleId: role._id,
    tokenHash,
    invitedBy: actor.user._id,
    expiresAt: new Date(Date.now() + inviteDays() * 24 * 60 * 60 * 1000),
  });

  try {
    await sendEmail({
      to: cleanEmail,
      subject: `You are invited to join ${tenant.name}`,
      text: `${actor.user.name} invited you to join ${tenant.name} as ${role.name}.\n\nOpen this link to set your password:\n${inviteLink(tenant, token)}\n\nThe link works once and expires in ${inviteDays()} days.`,
    });
  } catch (err) {
    await invitation.deleteOne(); // no invitation without an email
    console.error(err);
    throw new AppError(502, 'EMAIL_FAILED', 'The invitation email could not be sent');
  }

  return toDto(invitation, role.name);
}

export async function listInvitations(db) {
  const [invitations, roles] = await Promise.all([
    db.model('Invitation').find().sort({ createdAt: -1 }).limit(100).lean(),
    db.model('Role').find().select('name').lean(),
  ]);
  const names = new Map(roles.map((role) => [String(role._id), role.name]));
  return invitations.map((invitation) => toDto(invitation, names.get(String(invitation.roleId)) ?? ''));
}

export async function deleteInvitation(db, id) {
  const invitation = mongoose.isValidObjectId(id) ? await db.model('Invitation').findById(id) : null;
  if (!invitation) throw new AppError(404, 'INVITATION_NOT_FOUND', 'Invitation not found');
  if (invitation.acceptedAt) throw new AppError(409, 'ALREADY_ACCEPTED', 'This invitation was already accepted');
  await invitation.deleteOne();
}

// Used by the accept page to show who is invited, before asking for a password
export async function verifyInvitation(db, tenant, token) {
  const invitation = await findUsable(db, token);
  const role = await db.model('Role').findById(invitation.roleId).select('name').lean();
  return { email: invitation.email, roleName: role?.name ?? '', companyName: tenant.name, expiresAt: invitation.expiresAt };
}

export async function acceptInvitation(db, { token, name, password }) {
  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (cleanName.length < 2 || cleanName.length > 60) throw invalid('name', 'Name must be 2 to 60 characters');
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    throw invalid('password', 'Password must be 8 to 72 characters');
  }

  const invitation = await findUsable(db, token);

  const role = await db.model('Role').findById(invitation.roleId).select('name').lean();
  if (!role) throw new AppError(409, 'INVITATION_ROLE_MISSING', 'The role of this invitation no longer exists. Ask for a new invitation.');

  // Mark it as used in one step, so two requests at once cannot both succeed
  const claimed = await db.model('Invitation').findOneAndUpdate(
    { _id: invitation._id, acceptedAt: null },
    { acceptedAt: new Date() }
  );
  if (!claimed) throw invalidInvitation();

  try {
    const user = await db.model('User').create({
      name: cleanName,
      email: invitation.email,
      passwordHash: await hashPassword(password),
      roleId: role._id,
      isOwner: false,
    });
    return { id: user._id, name: user.name, email: user.email, roleName: role.name };
  } catch (err) {
    await db.model('Invitation').updateOne({ _id: invitation._id }, { acceptedAt: null }); // the invitation stays usable
    if (err.code === 11000) throw new AppError(409, 'USER_EXISTS', 'A user with this email already exists');
    throw err;
  }
}