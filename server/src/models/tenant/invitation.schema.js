import mongoose from 'mongoose';

const { Schema } = mongoose;

const invitationSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    roleId: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
    tokenHash: { type: String, required: true, unique: true }, // only the hash is stored
    invitedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    expiresAt: { type: Date, required: true },
    acceptedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

invitationSchema.index({ email: 1 });
invitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 }); // removed 30 days after it expired

export default invitationSchema;