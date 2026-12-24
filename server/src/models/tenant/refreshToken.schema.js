import mongoose from 'mongoose';

const { Schema } = mongoose;

const refreshTokenSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tokenHash: { type: String, required: true, unique: true }, // only the hash is stored, never the token
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null }, // set when the token was swapped for a new one
    userAgent: { type: String, default: '' }, // which browser or device
  },
  { timestamps: true }
);

refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // MongoDB deletes expired tokens by itself
refreshTokenSchema.index({ userId: 1 });

export default refreshTokenSchema;