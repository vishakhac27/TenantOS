import asyncHandler from '../../utils/asyncHandler.js';
import * as workspaceService from '../../services/tenant/workspaceService.js';

export const getCompanySettings = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { tenant: workspaceService.formatTenantSettings(req.tenant) } });
});

export const patchCompanySettings = asyncHandler(async (req, res) => {
  const tenant = await workspaceService.updateCompanySettings({
    tenantId: req.tenant._id,
    body: req.body,
  });
  res.json({ success: true, data: { tenant } });
});

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await workspaceService.getDashboardSummary({
    db: req.db,
    tenant: req.tenant,
  });
  res.json({ success: true, data });
});
