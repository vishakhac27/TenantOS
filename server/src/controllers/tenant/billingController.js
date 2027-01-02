import asyncHandler from '../../utils/asyncHandler.js';
import { listPlans } from '../../services/platform/planService.js';
import { listInvoices, getInvoice, listPayments } from '../../services/platform/billingService.js';
import { getBillingSummary } from '../../services/tenant/billingService.js';

export const summary = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await getBillingSummary({ db: req.db, tenant: req.tenant }) });
});

export const plans = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { plans: await listPlans({ onlyActive: true }) } });
});

export const invoices = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await listInvoices({ tenantId: req.tenant._id, query: req.query }) });
});

export const invoice = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { invoice: await getInvoice({ tenantId: req.tenant._id, id: req.params.id }) } });
});

export const payments = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await listPayments({ tenantId: req.tenant._id, query: req.query }) });
});