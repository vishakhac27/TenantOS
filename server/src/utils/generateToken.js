
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

export function generateAccessToken(userId, tenantId) {
  return jwt.sign(
    {
      userId: String(userId),
      tenantId: String(tenantId),
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
    }
  );
}

// Throws if the token is invalid or expired
export function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET, { algorithms: ['HS256'] });
}

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// The refresh token is a random string, not a JWT. Only its hash is saved in the database.
export function createRefreshToken() {
  const token = crypto.randomBytes(48).toString('hex');
  return { 
    token, tokenHash: hashToken(token) 
  };
}

// A random secret for links (invitations). Only its hash is saved in the database.
export function createOpaqueToken() {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, tokenHash: hashToken(token) };
}