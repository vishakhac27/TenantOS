import PlatformUser from '../models/master/PlatformUser.js';
import { verifyPlatformToken } from '../utils/generateToken.js';

const unauthorized = (res, code, message) =>
  res.status(401).json({ success: false, error: { code, message } });

export default async function platformAuthMiddleware(req, res, next) {
  try {
    const [scheme, token] = (req.get('authorization') || '').split(' ');
    if (scheme !== 'Bearer' || !token) return unauthorized(res, 'NO_TOKEN', 'Login required');

    let payload;
    try {
      payload = verifyPlatformToken(token);
    } catch (err) {
      return err.name === 'TokenExpiredError'
        ? unauthorized(res, 'TOKEN_EXPIRED', 'Token expired')
        : unauthorized(res, 'INVALID_TOKEN', 'Invalid token');
    }

    const user = await PlatformUser.findById(payload.userId);
    if (!user || user.status !== 'active') return unauthorized(res, 'INVALID_TOKEN', 'Invalid token');

    req.platformUser = user;
    return next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } });
  }
}