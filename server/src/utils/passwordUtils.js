
import bcrypt from 'bcryptjs';

// Convert plain password into a secure hash
export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

// Compare entered password with stored hash
export async function comparePassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}
