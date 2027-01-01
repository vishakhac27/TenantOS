import { login, refresh, logout } from '../../services/tenant/authService.js';
import { REFRESH_COOKIE, refreshCookieOptions, refreshCookieClearOptions } from '../../utils/authCookie.js';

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


export async function getMe(req, res) {
  try {
    const role = await req.db
      .model('Role')
      .findById(req.user.roleId)
      .select('name permissions')
      .lean();

    return res.json({
      success: true,
      data: {
        user: req.user,
        role: role || null,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL',
        message: 'Something went wrong',
      },
    });
  }
}


export async function refreshSession(req, res) {
  try {
    const result = await refresh({
      db: req.db,
      tenant: req.tenant,
      refreshToken: req.cookies?.[REFRESH_COOKIE],
      userAgent: req.get('user-agent') || '',
    });

    if (!result) {
      res.clearCookie(REFRESH_COOKIE, refreshCookieClearOptions);
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_REFRESH_TOKEN', message: 'Please log in again' },
      });
    }

    res.cookie(REFRESH_COOKIE, result.refreshToken, refreshCookieOptions(result.expiresAt));
    return res.json({ success: true, data: { accessToken: result.accessToken } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } });
  }
}

export async function logoutUser(req, res) {
  try {
    await logout({ db: req.db, refreshToken: req.cookies?.[REFRESH_COOKIE] });
    res.clearCookie(REFRESH_COOKIE, refreshCookieClearOptions);
    return res.json({ success: true, data: { message: 'Logged out' } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } });
  }
}