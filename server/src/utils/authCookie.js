export const REFRESH_COOKIE = 'refreshToken';

export const refreshCookieOptions = (expiresAt) => ({
  httpOnly: true,                                  // JavaScript cannot read it
  secure: process.env.NODE_ENV === 'production',   // HTTPS only in production
  sameSite: 'lax',
  path: '/api/v1/auth',                            // sent only to the auth routes
  expires: expiresAt,
});