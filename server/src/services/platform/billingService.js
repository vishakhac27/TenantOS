import mongoose from 'mongoose';
import Tenant from '../../models/master/Tenant.js';
import Subscription from '../../models/master/Subscription.js';
import Invoice from '../../models/master/Invoice.js';
import Payment from '../../models/master/Payment.js';
import AppError from '../../utils/AppError.js';
import { DEFAULT_PLAN_CODE } from '../../config/plans.js';
import { getPaging } from '../../utils/queryHelpers.js';
import { invalid, cleanText } from '../../utils/validators.js';
import { getPlanByCode, seedDefaultPlans } from './planService.js';
import { getSettings, nextInvoiceNumber } from './settingsService.js';

const PERIOD_DAYS = 30;
const INVOICE_STATUSES = ['open', 'paid', 'void'];
const PAYMENT_METHODS = ['card', 'bank_transfer', 'cash', 'other'];

const addDays = (date, days) => new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

// ---- names of companies, for the lists that span all companies ----

async function loadTenants(docs) {
  const ids = [...new Set(docs.map((doc) => String(doc.tenantId)))];
  const tenants = await Tenant.find({ _id: { $in: ids } }).select('name subdomain').lean();
  return new Map(tenants.map((tenant) => [String(tenant._id), tenant]));
}

function tenantRef(tenants, id) {
  const tenant = tenants?.get(String(id));
  return tenant ? { id: tenant._id, name: tenant.name, subdomain: tenant.subdomain } : undefined;
}

// A company sees only its own records: its id always comes from the request's company, never from the query
function tenantFilter(tenantId, query) {
  if (tenantId) return { tenantId };
  if (query.tenantId === undefined) return {};
  if (!mongoose.isValidObjectId(query.tenantId)) throw invalid('tenantId', 'Invalid company id');
  return { tenantId: query.tenantId };
}

// ---- response shapes ----

export const toSubscriptionDto = (subscription, { overdue = false, tenants } = {}) => ({
  id: subscription._id,
  tenant: tenantRef(tenants, subscription.tenantId),
  tenantId: subscription.tenantId,
  planCode: subscription.planCode,
  status: overdue ? 'past_due' : 'active',
  priceMonthly: subscription.priceMonthly,
  currency: subscription.currency,
  currentPeriodStart: subscription.currentPeriodStart,
  currentPeriodEnd: subscription.currentPeriodEnd,
});

const toInvoiceDto = (invoice, tenants) => ({
  id: invoice._id,
  tenant: tenantRef(tenants, invoice.tenantId),
  number: invoice.number,
  planCode: invoice.planCode,
  description: invoice.description,
  amount: invoice.amount,
  currency: invoice.currency,
  status: invoice.status,
  issuedAt: invoice.issuedAt,
  dueAt: invoice.dueAt,
  paidAt: invoice.paidAt,
  periodStart: invoice.periodStart,
  periodEnd: invoice.periodEnd,
});

const toPaymentDto = (payment, { tenants, invoiceNumbers } = {}) => ({
  id: payment._id,
  tenant: tenantRef(tenants, payment.tenantId),
  invoiceId: payment.invoiceId,
  invoiceNumber: invoiceNumbers?.get(String(payment.invoiceId)) ?? '',
  amount: payment.amount,
  currency: payment.currency,
  method: payment.method,
  reference: payment.reference,
  paidAt: payment.paidAt,
});

// ---- subscriptions ----

// The subscription of one company, with its status worked out (past_due when an invoice is overdue)
export async function getSubscriptionDto(tenantId) {
  const [subscription, overdue] = await Promise.all([
    Subscription.findOne({ tenantId }).lean(),
    Invoice.exists({ tenantId, status: 'open', dueAt: { $lt: new Date() } }),
  ]);
  return subscription ? toSubscriptionDto(subscription, { overdue: Boolean(overdue) }) : null;
}

// Every company starts on the default plan
export async function createInitialSubscription(tenant) {
  let plan = await getPlanByCode(DEFAULT_PLAN_CODE);
  if (!plan) {
    await seedDefaultPlans();
    plan = await getPlanByCode(DEFAULT_PLAN_CODE);
  }
  if (!plan) throw new AppError(500, 'PLAN_MISSING', 'The default plan is not set up');

  await Subscription.create({
    tenantId: tenant._id,
    planCode: plan.code,
    priceMonthly: plan.priceMonthly,
    currency: plan.currency,
    currentPeriodStart: new Date(),
    currentPeriodEnd: null,
  });
}

export async function listSubscriptions(query) {
  const filter = {};
  const overdueIds = await Invoice.distinct('tenantId', { status: 'open', dueAt: { $lt: new Date() } });

  if (query.status !== undefined) {
    if (query.status === 'past_due') filter.tenantId = { $in: overdueIds };
    else if (query.status === 'active') filter.tenantId = { $nin: overdueIds };
    else throw invalid('status', 'Status must be active or past_due');
  }
  if (query.planCode !== undefined) {
    if (typeof query.planCode !== 'string') throw invalid('planCode', 'Invalid plan code');
    filter.planCode = query.planCode.toLowerCase();
  }

  const { page, limit, skip } = getPaging(query);
  const [subscriptions, total] = await Promise.all([
    Subscription.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Subscription.countDocuments(filter),
  ]);

  const tenants = await loadTenants(subscriptions);
  const overdue = new Set(overdueIds.map(String));
  return {
    subscriptions: subscriptions.map((item) =>
      toSubscriptionDto(item, { overdue: overdue.has(String(item.tenantId)), tenants })
    ),
    page,
    limit,
    total,
  };
}

// Moves a company to another plan. A paid plan creates an open invoice.
export async function assignPlan(tenantId, planCode) {
  const tenant = mongoose.isValidObjectId(tenantId) ? await Tenant.findById(tenantId).select('plan').lean() : null;
  if (!tenant) throw new AppError(404, 'TENANT_NOT_FOUND', 'Company not found');

  const plan = await getPlanByCode(planCode);
  if (!plan) throw new AppError(404, 'PLAN_NOT_FOUND', 'Plan not found');
  if (!plan.isActive) throw new AppError(409, 'PLAN_INACTIVE', 'This plan is not available');
  if (tenant.plan === plan.code) throw new AppError(409, 'ALREADY_ON_PLAN', 'The company is already on this plan');

  const now = new Date();
  const periodEnd = plan.priceMonthly > 0 ? addDays(now, PERIOD_DAYS) : null;

  const subscription = await Subscription.findOneAndUpdate(
    { tenantId: tenant._id },
    {
      $set: {
        planCode: plan.code,
        priceMonthly: plan.priceMonthly,
        currency: plan.currency,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      },
    },
    { new: true, upsert: true }
  ).lean();
  await Tenant.updateOne({ _id: tenant._id }, { $set: { plan: plan.code } });

  let invoice = null;
  if (plan.priceMonthly > 0) {
    const { invoiceDueDays } = await getSettings();
    invoice = await Invoice.create({
      tenantId: tenant._id,
      number: await nextInvoiceNumber(),
      planCode: plan.code,
      description: `${plan.name} plan, ${PERIOD_DAYS} days`,
      amount: plan.priceMonthly,
      currency: plan.currency,
      status: 'open',
      issuedAt: now,
      dueAt: addDays(now, invoiceDueDays),
      periodStart: now,
      periodEnd,
    });
  }

  return {
    subscription: toSubscriptionDto(subscription),
    invoice: invoice ? toInvoiceDto(invoice) : null,
  };
}

// ---- invoices ----

export async function listInvoices({ tenantId, query }) {
  const filter = tenantFilter(tenantId, query);

  if (query.status !== undefined) {
    if (!INVOICE_STATUSES.includes(query.status)) throw invalid('status', 'Status must be open, paid or void');
    filter.status = query.status;
  }

  const { page, limit, skip } = getPaging(query);
  const [invoices, total] = await Promise.all([
    Invoice.find(filter).sort({ issuedAt: -1 }).skip(skip).limit(limit).lean(),
    Invoice.countDocuments(filter),
  ]);

  const tenants = tenantId ? undefined : await loadTenants(invoices);
  return { invoices: invoices.map((invoice) => toInvoiceDto(invoice, tenants)), page, limit, total };
}

export async function getInvoice({ tenantId, id }) {
  const invoice = mongoose.isValidObjectId(id)
    ? await Invoice.findOne({ _id: id, ...(tenantId ? { tenantId } : {}) }).lean()
    : null;
  if (!invoice) throw new AppError(404, 'INVOICE_NOT_FOUND', 'Invoice not found');

  const tenants = tenantId ? undefined : await loadTenants([invoice]);
  return toInvoiceDto(invoice, tenants);
}

export async function voidInvoice(id) {
  const invoice = mongoose.isValidObjectId(id)
    ? await Invoice.findOneAndUpdate({ _id: id, status: 'open' }, { $set: { status: 'void' } }, { new: true }).lean()
    : null;
  if (!invoice) throw new AppError(409, 'INVOICE_NOT_OPEN', 'Only an open invoice can be voided');
  return toInvoiceDto(invoice);
}

// ---- payments ----

export async function listPayments({ tenantId, query }) {
  const filter = tenantFilter(tenantId, query);

  const { page, limit, skip } = getPaging(query);
  const [payments, total] = await Promise.all([
    Payment.find(filter).sort({ paidAt: -1 }).skip(skip).limit(limit).lean(),
    Payment.countDocuments(filter),
  ]);

  const invoices = await Invoice.find({ _id: { $in: payments.map((payment) => payment.invoiceId) } }).select('number').lean();
  const invoiceNumbers = new Map(invoices.map((invoice) => [String(invoice._id), invoice.number]));
  const tenants = tenantId ? undefined : await loadTenants(payments);

  return {
    payments: payments.map((payment) => toPaymentDto(payment, { tenants, invoiceNumbers })),
    page,
    limit,
    total,
  };
}

// The Super Admin records that an invoice was paid. The whole invoice is paid at once.
export async function recordPayment(invoiceId, body = {}, platformUser) {
  if (!PAYMENT_METHODS.includes(body.method)) {
    throw invalid('method', `Method must be one of: ${PAYMENT_METHODS.join(', ')}`);
  }
  const reference = cleanText(body.reference, 'reference', { max: 120 });

  const found = mongoose.isValidObjectId(invoiceId) ? await Invoice.exists({ _id: invoiceId }) : null;
  if (!found) throw new AppError(404, 'INVOICE_NOT_FOUND', 'Invoice not found');

  // Mark it as paid in one step, so two requests at once cannot both succeed
  const invoice = await Invoice.findOneAndUpdate(
    { _id: invoiceId, status: 'open' },
    { $set: { status: 'paid', paidAt: new Date() } },
    { new: true }
  ).lean();
  if (!invoice) throw new AppError(409, 'INVOICE_NOT_OPEN', 'Only an open invoice can be paid');

  try {
    const payment = await Payment.create({
      tenantId: invoice.tenantId,
      invoiceId: invoice._id,
      amount: invoice.amount,
      currency: invoice.currency,
      method: body.method,
      reference,
      paidAt: invoice.paidAt,
      recordedBy: platformUser._id,
    });
    return {
      invoice: toInvoiceDto(invoice),
      payment: toPaymentDto(payment, { invoiceNumbers: new Map([[String(invoice._id), invoice.number]]) }),
    };
  } catch (err) {
    await Invoice.updateOne({ _id: invoice._id }, { $set: { status: 'open' }, $unset: { paidAt: '' } }); // undo
    throw err;
  }
}