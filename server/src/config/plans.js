export const DEFAULT_PLAN_CODE = 'free';

// Money is always a whole number in the smallest unit (for USD, 2900 means $29.00)
export const DEFAULT_PLANS = [
  {
    code: 'free',
    name: 'Free',
    description: 'For trying TenantOS',
    priceMonthly: 0,
    maxUsers: 10,
    highlights: ['Up to 10 users', 'Roles and permissions', 'Company branding'],
    sortOrder: 1,
  },
  {
    code: 'pro',
    name: 'Pro',
    description: 'For growing teams',
    priceMonthly: 2900,
    maxUsers: 50,
    highlights: ['Up to 50 users', 'Everything in Free', 'Invoices and payment history'],
    sortOrder: 2,
  },
  {
    code: 'enterprise',
    name: 'Enterprise',
    description: 'For large organizations',
    priceMonthly: 9900,
    maxUsers: 500,
    highlights: ['Up to 500 users', 'Everything in Pro', 'Priority support'],
    sortOrder: 3,
  },
];