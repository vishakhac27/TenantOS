import asyncHandler from '../../utils/asyncHandler.js';
import * as tenantService from '../../services/platform/platformTenantService.js';
import { assignPlan } from '../../services/platform/billingService.js';
import { getPlatformDashboard } from '../../services/platform/platformDashboardService.js';

export const dashboard = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await getPlatformDashboard() });
});

export const list = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await tenantService.listTenants(req.query) });
});

export const getOne = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await tenantService.getTenantDetails(req.params.id) });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const tenant = await tenantService.setTenantStatus(req.params.id, req.body?.status);
  res.json({ success: true, data: { tenant } });
});

export const updatePlan = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await assignPlan(req.params.id, req.body?.planCode) });
});