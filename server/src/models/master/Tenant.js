import mongoose from 'mongoose';
import {
  SUBDOMAIN_PATTERN, RESERVED_SUBDOMAINS, COMPANY_NAME, COMPANY_SIZES, TENANT_STATUSES, dbNameFor,
} from '../../config/tenantRules.js';
import { DEFAULT_PLAN_CODE } from '../../config/plans.js';

const tenantSchema = new mongoose.Schema(
  {
    // identity and routing
    name: { type: String, required: true, trim: true, minlength: COMPANY_NAME.min, maxlength: COMPANY_NAME.max },
    subdomain: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [SUBDOMAIN_PATTERN, 'Use 3 to 30 lowercase letters, numbers or hyphens, not starting or ending with a hyphen'],
      validate: {
        validator: (value) => !RESERVED_SUBDOMAINS.includes(value),
        message: 'This subdomain is reserved',
      },
    },
    dbName: { type: String, required: true, unique: true }, // always set by the server (hook below)

    // platform
    status: { type: String, enum: TENANT_STATUSES, default: 'active' },
    plan: { type: String, trim: true, lowercase: true, default: DEFAULT_PLAN_CODE }, // a plan code, see Plan

    // company details
    profile: {
      contactEmail: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
      industry: { type: String, trim: true, default: '' },
      size: { type: String, enum: COMPANY_SIZES },
      country: { type: String, trim: true, uppercase: true, default: '' },
      timezone: { type: String, trim: true, default: 'UTC' },
      address: {
        line1: { type: String, default: '' },
        line2: { type: String, default: '' },
        city: { type: String, default: '' },
        state: { type: String, default: '' },
        postalCode: { type: String, default: '' },
      },
    },

    branding: {
      logoUrl: { type: String, default: '' },
      logoPublicId: { type: String, default: '' }, // Cloudinary's id, needed to replace or delete the logo
      primaryColor: { type: String, default: '#2563eb' },
      secondaryColor: { type: String, default: '#1e293b' },
    },

    features: { type: Map, of: Boolean, default: {} }, // only the flags this company changed
  },
  { timestamps: true }
);

// The database name is built from the subdomain by the server, never typed by a user
tenantSchema.pre('validate', function () {
  if (this.isNew) this.dbName = dbNameFor(this.subdomain);
});

export default mongoose.model('Tenant', tenantSchema);