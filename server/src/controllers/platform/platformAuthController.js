import asyncHandler from '../../utils/asyncHandler.js';
import AppError from '../../utils/AppError.js';
import { platformLogin } from '../../services/platform/platformAuthService.js';

const toDto = (user) => ({ id: user._id, name: user.name, email: user.email });

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Email and password are required');
  }

  const result = await platformLogin({ email: email.trim().toLowerCase(), password });
  if (!result) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');

  res.json({ success: true, data: { accessToken: result.accessToken, user: toDto(result.user) } });
});

// The token is not stored on the server, so the client just forgets it
export const logout = (req, res) => {
  res.json({ success: true, data: { message: 'Logged out' } });
};

export const me = (req, res) => {
  res.json({ success: true, data: { user: toDto(req.platformUser) } });
};