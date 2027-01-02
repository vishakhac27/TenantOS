import asyncHandler from '../../utils/asyncHandler.js';
import * as planService from '../../services/platform/planService.js';
import * as billingService from '../../services/platform/billingService.js';

export const plans = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { plans: await planService.listPlansWithUsage() } });
});

export const createPlan = asyncHandler(async (req, res) => {
  const plan = await planService.createPlan(req.body ?? {});
  res.status(201).json({ success: true, data: { plan } });
});

export const updatePlan = asyncHandler(async (req, res) => {
  const plan = await planService.updatePlan(req.params.code, req.body ?? {});
  res.json({ success: true, data: { plan } });
});

export const subscriptions = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await billingService.listSubscriptions(req.query) });
});

export const invoices = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await billingService.listInvoices({ query: req.query }) });
});

export const invoice = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { invoice: await billingService.getInvoice({ id: req.params.id }) } });
});

export const recordPayment = asyncHandler(async (req, res) => {
  const result = await billingService.recordPayment(req.params.id, req.body ?? {}, req.platformUser);
  res.status(201).json({ success: true, data: result });
});

export const voidInvoice = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { invoice: await billingService.voidInvoice(req.params.id) } });
});

export const payments = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await billingService.listPayments({ query: req.query }) });
});