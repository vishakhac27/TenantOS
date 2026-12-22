export const REFRESH_COOKIE = 'refreshToken';

const base = {
  httpOnly: true,                                  // JavaScript cannot read it
  secure: process.env.NODE_ENV === 'production',   // HTTPS only in production
  sameSite: 'lax',
  path: '/api/v1/auth',                            // sent only to the auth routes
};

export const refreshCookieOptions = (expiresAt) => ({ ...base, expires: expiresAt });
export const refreshCookieClearOptions = base; // clearing must use the same path