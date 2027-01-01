import asyncHandler from '../../utils/asyncHandler.js';
import AppError from '../../utils/AppError.js';
import { toUserDto, toRoleBrief } from '../../utils/dto.js';
import * as authService from '../../services/tenant/authService.js';
import { REFRESH_COOKIE, refreshCookieOptions, refreshCookieClearOptions } from '../../utils/authCookie.js';

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Email and password are required');
  }

  const result = await authService.login({
    db: req.db,
    tenant: req.tenant,
    email: email.trim().toLowerCase(),
    password,
    userAgent: req.get('user-agent') || '',
  });
  if (!result) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');

  res.cookie(REFRESH_COOKIE, result.refreshToken, refreshCookieOptions(result.expiresAt));
  res.json({
    success: true,
    data: {
      accessToken: result.accessToken,
      user: toUserDto(result.user, result.role.name),
      role: toRoleBrief(result.role),
    },
  });
});

export const refreshSession = asyncHandler(async (req, res) => {
  const result = await authService.refresh({
    db: req.db,
    tenant: req.tenant,
    refreshToken: req.cookies?.[REFRESH_COOKIE],
    userAgent: req.get('user-agent') || '',
  });

  if (!result) {
    res.clearCookie(REFRESH_COOKIE, refreshCookieClearOptions);
    throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Please log in again');
  }

  res.cookie(REFRESH_COOKIE, result.refreshToken, refreshCookieOptions(result.expiresAt));
  res.json({ success: true, data: { accessToken: result.accessToken } });
});

export const logoutUser = asyncHandler(async (req, res) => {
  await authService.logout({ db: req.db, refreshToken: req.cookies?.[REFRESH_COOKIE] });
  res.clearCookie(REFRESH_COOKIE, refreshCookieClearOptions);
  res.json({ success: true, data: { message: 'Logged out' } });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: toUserDto(req.user, req.role.name), role: toRoleBrief(req.role) } });
});

export const patchMe = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile({ user: req.user, name: req.body?.name });
  res.json({ success: true, data: { user: toUserDto(user, req.role.name) } });
});

export const postChangePassword = asyncHandler(async (req, res) => {
  await authService.changePassword({
    db: req.db,
    userId: req.user._id,
    currentPassword: req.body?.currentPassword,
    newPassword: req.body?.newPassword,
  });
  res.clearCookie(REFRESH_COOKIE, refreshCookieClearOptions); // the old session is over
  res.json({ success: true, data: { message: 'Password updated. Please log in again.' } });
});