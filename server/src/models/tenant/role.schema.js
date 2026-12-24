import mongoose from "mongoose";

const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    permissions: { type: [String], default: [] },
    isSystem: { type: Boolean, default: false }, // Admin and Member cannot be deleted
  },
  { timestamps: true }
);

roleSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });



export default roleSchema;