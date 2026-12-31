import jwt from 'jsonwebtoken';
import PlatformUser from '../models/master/PlatformUser.js';

const unauthorized = (res, code, message) =>
  res.status(401).json({ success: false, error: { code, message } });

export default async function platformAuthMiddleware(req, res, next) {
  try {
    const [scheme, token] = (req.get('authorization') || '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      return unauthorized(res, 'NO_TOKEN', 'Platform login required');
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET, { algorithms: ['HS256'] });
    } catch (err) {
      return err.name === 'TokenExpiredError'
        ? unauthorized(res, 'TOKEN_EXPIRED', 'Token expired')
        : unauthorized(res, 'INVALID_TOKEN', 'Invalid token');
    }

    if (payload.scope !== 'platform' || !payload.platformUserId) {
      return unauthorized(res, 'INVALID_TOKEN', 'Invalid platform token');
    }

    const admin = await PlatformUser.findById(payload.platformUserId);
    if (!admin || admin.status !== 'active') {
      return unauthorized(res, 'INVALID_TOKEN', 'Invalid platform token');
    }

    req.platformAdmin = admin;
    return next();
  } catch (err) {
    return next(err);
  }
}
