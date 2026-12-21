
import jwt from 'jsonwebtoken';

export function generateAccessToken(userId, tenantId) {
  return jwt.sign(
    {
      userId: userId.toString(),
      tenantId: tenantId.toString(),
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: '15m',
    }
  );
}
