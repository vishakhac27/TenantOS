import { hashPassword, comparePassword } from '../../utils/passwordUtils.js';
import { generateAccessToken, createRefreshToken, hashToken } from '../../utils/generateToken.js';

// Compared against when the email is unknown, so the response time does not reveal which emails exist
const DUMMY_HASH = await hashPassword('not-a-real-password');

// Two tabs can refresh at the same moment. A reuse inside this window is only refused, not treated as theft.
const REUSE_GRACE_MS = 10 * 1000;

const refreshDays = () => Number(process.env.REFRESH_TOKEN_DAYS) || 7;

// Creates a new access token and a new refresh token, and saves the refresh token's hash
async function issueTokens({ db, tenant, user, userAgent }) {
  const accessToken = generateAccessToken(user._id, tenant._id);

  const { token: refreshToken, tokenHash } = createRefreshToken();
  const expiresAt = new Date(Date.now() + refreshDays() * 24 * 60 * 60 * 1000);
  await db.model('RefreshToken').create({ userId: user._id, tokenHash, expiresAt, userAgent });

  return { accessToken, refreshToken, expiresAt };
}

// Returns null when the login fails, whatever the reason
export async function login({ db, tenant, email, password, userAgent }) {
  const user = await db.model('User').findOne({ email }).select('+passwordHash');

  const passwordOk = await comparePassword(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || user.status !== 'active' || !passwordOk) return null;

  const tokens = await issueTokens({ db, tenant, user, userAgent });
    const role = (await db.model('Role').findById(user.roleId).select('name permissions').lean())
    ?? { name: '', permissions: [] };

  return { user, role, ...tokens };
}

// Returns null when the refresh token cannot be used
export async function refresh({ db, tenant, refreshToken, userAgent }) {
  if (!refreshToken) return null;

  const RefreshToken = db.model('RefreshToken');
  const record = await RefreshToken.findOne({ tokenHash: hashToken(refreshToken) });
  if (!record) return null;

  // An already used token comes back: it may have been stolen, so end every session of this user
  if (record.usedAt) {
    if (Date.now() - record.usedAt.getTime() > REUSE_GRACE_MS) {
      await RefreshToken.deleteMany({ userId: record.userId });
    }
    return null;
  }
  if (record.expiresAt <= new Date()) return null;

  // Mark it as used in one step, so two requests at once cannot both succeed
  const claimed = await RefreshToken.findOneAndUpdate({ _id: record._id, usedAt: null }, { usedAt: new Date() });
  if (!claimed) return null;

  const user = await db.model('User').findById(record.userId);
  if (!user || user.status !== 'active') return null;

  return issueTokens({ db, tenant, user, userAgent });
}

export async function logout({ db, refreshToken }) {
  if (!refreshToken) return;
  await db.model('RefreshToken').deleteOne({ tokenHash: hashToken(refreshToken) });
}
