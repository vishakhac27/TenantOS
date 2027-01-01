import Tenant from '../../models/master/Tenant.js';
import Subscription from '../../models/master/Subscription.js';
import Invoice from '../../models/master/Invoice.js';
import Payment from '../../models/master/Payment.js';
import { getSettings } from './settingsService.js';

export async function getPlatformDashboard() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const paymentTotal = (match) =>
    Payment.aggregate([{ $match: match }, { $group: { _id: null, amount: { $sum: '$amount' } } }]);

  const [
    totalTenants, activeTenants, suspendedTenants,
    totalSubscriptions, paidSubscriptions,
    revenueAll, revenueMonth, openInvoices,
    byPlan, recentTenants, settings,
  ] = await Promise.all([
    Tenant.countDocuments(),
    Tenant.countDocuments({ status: 'active' }),
    Tenant.countDocuments({ status: 'suspended' }),
    Subscription.countDocuments(),
    Subscription.countDocuments({ priceMonthly: { $gt: 0 } }),
    paymentTotal({}),
    paymentTotal({ paidAt: { $gte: monthStart } }),
    Invoice.aggregate([
      { $match: { status: 'open' } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } },
    ]),
    Subscription.aggregate([{ $group: { _id: '$planCode', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Tenant.find().sort({ createdAt: -1 }).limit(5).select('name subdomain status plan createdAt').lean(),
    getSettings(),
  ]);

  return {
    tenants: { total: totalTenants, active: activeTenants, suspended: suspendedTenants },
    subscriptions: { total: totalSubscriptions, paid: paidSubscriptions },
    revenue: {
      currency: settings.currency,
      total: revenueAll[0]?.amount ?? 0,
      thisMonth: revenueMonth[0]?.amount ?? 0,
    },
    invoices: { open: openInvoices[0]?.count ?? 0, openAmount: openInvoices[0]?.amount ?? 0 },
    plans: byPlan.map((item) => ({ planCode: item._id, count: item.count })),
    recentTenants: recentTenants.map((tenant) => ({
      id: tenant._id,
      name: tenant.name,
      subdomain: tenant.subdomain,
      status: tenant.status,
      plan: tenant.plan,
      createdAt: tenant.createdAt,
    })),
  };
}