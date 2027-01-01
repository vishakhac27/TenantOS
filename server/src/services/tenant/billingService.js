import { getPlanByCode } from '../platform/planService.js';
import { getSubscriptionDto } from '../platform/billingService.js';

export async function getBillingSummary({ db, tenant }) {
  const [plan, subscription, activeUsers, pendingInvitations] = await Promise.all([
    getPlanByCode(tenant.plan),
    getSubscriptionDto(tenant._id),
    db.model('User').countDocuments({ status: 'active' }),
    db.model('Invitation').countDocuments({ acceptedAt: null, expiresAt: { $gt: new Date() } }),
  ]);

  return {
    plan,
    subscription,
    usage: { activeUsers, pendingInvitations, maxUsers: plan?.maxUsers ?? null },
  };
}