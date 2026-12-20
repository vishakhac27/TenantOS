export const SUBDOMAIN_PATTERN = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/; // 3 to 30 characters
export const RESERVED_SUBDOMAINS = ['www', 'api', 'admin', 'app', 'master', 'static'];
export const COMPANY_NAME = { min: 2, max: 80 };
export const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-1000', '1000+'];
export const PLANS = ['free', 'pro', 'enterprise'];
export const TENANT_STATUSES = ['active', 'suspended'];

export const DB_PREFIX = 'tenant_';
export const DB_NAME_PATTERN = /^tenant_[a-z0-9-]{3,30}$/;
export const dbNameFor = (subdomain) => `${DB_PREFIX}${subdomain}`;