import { hashPassword, comparePassword } from '../../utils/passwordUtils.js';
import { generateAccessToken, createRefreshToken } from '../../utils/generateToken.js';

// Compared against when the email is unknown so response time does not reveal valid emails
const DUMMY_HASH = await hashPassword('not-a-real-password');

const refreshDays = () => Number(process.env.REFRESH_TOKEN_DAYS) || 7;

// Returns null when login fails for any reason
export async function login({ db, tenant, email, password, userAgent }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || !password) return null;

  const user = await db
    .model('User')
    .findOne({ email: normalizedEmail })
    .select('+passwordHash');

  const passwordOk = await comparePassword(
    password,
    user ? user.passwordHash : DUMMY_HASH
  );
  if (!user || user.status !== 'active' || !passwordOk) return null;

  const accessToken = generateAccessToken({
    userId: String(user._id),
    tenantId: String(tenant._id),
  });

  const { token: refreshToken, tokenHash } = createRefreshToken();
  const expiresAt = new Date(Date.now() + refreshDays() * 24 * 60 * 60 * 1000);

  await db.model('RefreshToken').create({
    userId: user._id,
    tokenHash,
    expiresAt,
    userAgent: userAgent || '',
  });

  const role = await db
    .model('Role')
    .findById(user.roleId)
    .select('name permissions')
    .lean();

  return {
    user: user.toJSON(),
    role,
    accessToken,
    refreshToken,
    expiresAt,
  };
}
