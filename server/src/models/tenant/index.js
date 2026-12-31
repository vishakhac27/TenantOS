import roleSchema from './role.schema.js';
import userSchema from './user.schema.js';
import refreshTokenSchema from './refreshToken.schema.js';
import invitationSchema from './invitation.schema.js';
import projectSchema from './project.schema.js';

export default {
  Role: roleSchema,
  User: userSchema,   
  RefreshToken: refreshTokenSchema, 
  Invitation: invitationSchema,  
  Project: projectSchema,  //(commented out for now, as user management is not yet implemented)
  Customer: customerSchema,
};