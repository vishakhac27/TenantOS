import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Company users: the token carries the company, and is signed with JWT_ACCESS_SECRET
export function generateAccessToken({ userId, tenantId }) {
  return jwt.sign({ userId: String(userId), tenantId: String(tenantId) }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
  });
}

// Throws if the token is invalid or expired
export function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET, { algorithms: ['HS256'] });
}

// Platform staff: a different secret, so a company token can never pass as a platform token
export function generatePlatformToken({ userId }) {
  return jwt.sign({ userId: String(userId), type: 'platform' }, process.env.JWT_PLATFORM_SECRET, {
    expiresIn: process.env.PLATFORM_TOKEN_EXPIRES || '1h',
  });
}

export function verifyPlatformToken(token) {
  const payload = jwt.verify(token, process.env.JWT_PLATFORM_SECRET, { algorithms: ['HS256'] });
  if (payload.type !== 'platform') throw new Error('Not a platform token');
  return payload;
}

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// A random secret (refresh tokens, invitation links). Only its hash is saved in the database.
export function createOpaqueToken() {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, tokenHash: hashToken(token) };
}

export const createRefreshToken = createOpaqueToken;