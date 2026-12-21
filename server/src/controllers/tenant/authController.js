import { login } from '../../services/tenant/authService.js';
import { REFRESH_COOKIE, refreshCookieOptions } from '../../utils/authCookie.js';

export async function loginUser(req, res) {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Email and password are required' },
    });
  }

  try {
    const result = await login({
      db: req.db,
      tenant: req.tenant,
      email: email.trim().toLowerCase(),
      password,
      userAgent: req.get('user-agent') || '',
    });

    if (!result) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' },
      });
    }

    res.cookie(REFRESH_COOKIE, result.refreshToken, refreshCookieOptions(result.expiresAt));
    return res.json({
      success: true,
      data: { accessToken: result.accessToken, user: result.user, role: result.role },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } });
  }
}