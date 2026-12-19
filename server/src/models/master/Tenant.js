import mongoose from "mongoose";

const SUBDOMAIN_PATTERN = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/; // subdomain name could be 3 to 30 characters
const RESERVED_SUBDOMAINS = ["www", "api", "admin", "app", "master", "static"]; //cannot store company with these names, because they are reserved for the platform itself

const tenantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    subdomain: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [SUBDOMAIN_PATTERN, "Use 3 to 30 lowercase letters, numbers or hyphens, not starting or ending with a hyphen"],
      validate: {
        validator: (value) => !RESERVED_SUBDOMAINS.includes(value),
        message: "This subdomain is reserved",
      },
    },
    dbName: { type: String, required: true, unique: true },  // it will set bythe server automatically, based on the subdomain

    // platform
    status: { type: String, enum: ["active", "suspended"], default: "active" },
    plan: { type: String, enum: ["free", "pro", "enterprise"], default: "free" },

    // company details
    profile: {
      contactEmail: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
      industry: { type: String, trim: true, default: '' },
      size: { type: String, enum: ["1-10", "11-50", "51-200", "201-1000", "1000+"] },
      country: { type: String, trim: true, uppercase: true, default: '' },
      timezone: { type: String, trim: true, default: "UTC" },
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
      primaryColor: { type: String, default: "#2563eb" },
      secondaryColor: { type: String, default: "#1e293b" },
    },
  },
  { timestamps: true }
);

// The database name is always built from the subdomain by the server, never typed by a user
tenantSchema.pre("validate", function () {
  if (this.isNew) this.dbName = `tenant_${this.subdomain}`;
});

export default mongoose.model("Tenant", tenantSchema);

export { SUBDOMAIN_PATTERN, RESERVED_SUBDOMAINS };