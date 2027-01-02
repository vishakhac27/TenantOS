import AppError from './AppError.js';

export const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export const invalid = (field, message) =>
  new AppError(400, 'VALIDATION_ERROR', 'Please check the form', [{ field, message }]);

export function cleanText(value, field, { min = 0, max }) {
  const text = value === undefined || value === null ? '' : value;
  if (typeof text !== 'string') throw invalid(field, 'Must be text');
  const trimmed = text.trim();
  if (trimmed.length < min || trimmed.length > max) {
    throw invalid(field, min ? `Must be ${min} to ${max} characters` : `Must be ${max} characters or fewer`);
  }
  return trimmed;
}

export function cleanInt(value, field, { min, max }) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw invalid(field, `Must be a whole number from ${min} to ${max}`);
  }
  return value;
}

// Returns a list of { field, message }, empty when the admin details are fine
export function validateAdmin(admin) {
  if (!admin || typeof admin !== 'object') return [{ field: 'admin', message: 'Admin details are required' }];

  const errors = [];
  const { name, email, password } = admin;

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60) {
    errors.push({ field: 'admin.name', message: 'Name must be 2 to 60 characters' });
  }
  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
    errors.push({ field: 'admin.email', message: 'Enter a valid email' });
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    errors.push({ field: 'admin.password', message: 'Password must be 8 to 72 characters' });
  }
  return errors;
}