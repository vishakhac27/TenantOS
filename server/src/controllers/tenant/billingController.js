import asyncHandler from '../../utils/asyncHandler.js';
import * as billingService from '../../services/tenant/billingService.js';

export const getBilling = asyncHandler(async (req, res) => {
  const data = await billingService.getTenantBilling({ db: req.db, tenant: req.tenant });
  res.json({ success: true, data });
});

export const postChangePlan = asyncHandler(async (req, res) => {
  const data = await billingService.changeTenantPlan({
    db: req.db,
    tenant: req.tenant,
    planCode: req.body?.planCode,
  });
  res.json({ success: true, data });
});
