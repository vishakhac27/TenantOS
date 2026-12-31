import asyncHandler from '../../utils/asyncHandler.js';
import * as platformService from '../../services/platform/platformService.js';

export const postPlatformLogin = asyncHandler(async (req, res) => {
  const data = await platformService.loginPlatformAdmin(req.body || {});
  res.json({ success: true, data });
});

export const getPlatformDashboard = asyncHandler(async (req, res) => {
  const data = await platformService.getPlatformDashboard();
  res.json({ success: true, data });
});

export const getPlatformTenants = asyncHandler(async (req, res) => {
  const data = await platformService.listAllTenants(req.query);
  res.json({ success: true, data });
});

export const patchPlatformTenantStatus = asyncHandler(async (req, res) => {
  const tenant = await platformService.updateTenantStatus({
    tenantId: req.params.id,
    status: req.body?.status,
  });
  res.json({ success: true, data: { tenant } });
});

export const getPlatformPlans = asyncHandler(async (req, res) => {
  const plans = await platformService.listPlans();
  res.json({ success: true, data: { plans } });
});

export const patchPlatformPlan = asyncHandler(async (req, res) => {
  const plan = await platformService.updatePlan({
    planId: req.params.id,
    body: req.body,
  });
  res.json({ success: true, data: { plan } });
});

export const getPlatformBilling = asyncHandler(async (req, res) => {
  const data = await platformService.listSubscriptionsAndBilling(req.query);
  res.json({ success: true, data });
});
