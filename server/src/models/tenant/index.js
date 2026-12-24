import roleSchema from './role.schema.js';
import userSchema from './user.schema.js';
import refreshTokenSchema from './refreshToken.schema.js';

export default {
  Role: roleSchema,
  User: userSchema,   
  RefreshToken: refreshTokenSchema,   
  // Project: projectSchema,  //(commented out for now, as user management is not yet implemented)
};