import { verifyAccessToken } from '../utils/generateToken.js';

const unauthorized = (res, code, message) =>
  res.status(401).json({ success: false, error: { code, message } });

export default async function authMiddleware(req, res, next) {
  try {
    // 1. Read "Authorization: Bearer <token>"
    const [scheme, token] = (req.get('authorization') || '').split(' ');
    if (scheme !== 'Bearer' || !token) return unauthorized(res, 'NO_TOKEN', 'Login required');

    // 2. Check the signature and the expiry
    let payload;
    try {
      payload = verifyAccessToken(token);
      console.log('JWT payload:', payload);
    } catch (err) {
      console.log('JWT verify failed:', err.name, err.message);
      return err.name === 'TokenExpiredError'
        ? unauthorized(res, 'TOKEN_EXPIRED', 'Token expired')
        : unauthorized(res, 'INVALID_TOKEN', 'Invalid token');
    }

    // 3. A token from another company must never work here
    if (payload.tenantId !== String(req.tenant._id)) {
      console.log('Tenant mismatch:', { tokenTenant: payload.tenantId, headerTenant: String(req.tenant._id) });
      return unauthorized(res, 'INVALID_TOKEN', 'Invalid token');
    }

    // 4. The user must still exist and be active
    const user = await req.db.model('User').findById(payload.userId);
    if (!user || user.status !== 'active') {
      console.log('User check failed:', { userId: payload.userId, found: Boolean(user), status: user?.status });
      return unauthorized(res, 'INVALID_TOKEN', 'Invalid token');
    };

    req.user = user; // available to every route after this
    return next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } });
  }
}