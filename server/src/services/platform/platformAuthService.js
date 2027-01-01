import PlatformUser from '../../models/master/PlatformUser.js';
import { hashPassword, comparePassword } from '../../utils/passwordUtils.js';
import { generatePlatformToken } from '../../utils/generateToken.js';

// Compared against when the email is unknown, so the response time does not reveal which emails exist
const DUMMY_HASH = await hashPassword('not-a-real-password');

// Returns null when the login fails, whatever the reason
export async function platformLogin({ email, password }) {
  const user = await PlatformUser.findOne({ email }).select('+passwordHash');

  const passwordOk = await comparePassword(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || user.status !== 'active' || !passwordOk) return null;

  return { user, accessToken: generatePlatformToken({ userId: user._id }) };
}