import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: {
      type: String,
      required: true,
      unique: true, // username is unique per tenant, not globally
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'],
    },
    passwordHash: { type: String, required: true, select: false }, // hidden from normal queries
    roleId: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
    isOwner: { type: Boolean, default: false }, // true only for the admin who registered the company
    status: { type: String, enum: ['active', 'disabled'], default: 'active' },
  },
  { timestamps: true }
);

userSchema.index({ roleId: 1 }); // Index for faster queries when filtering by role

// Hide sensitive fields when converting to JSON
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export default userSchema;