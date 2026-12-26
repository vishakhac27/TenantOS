import { updateBranding } from '../../services/tenant/brandingService.js';

export function getBranding(req, res) {
  const { name, subdomain, branding } = req.tenant;
  res.json({ success: true, data: { name, subdomain, branding } });
}

export async function update(req, res) {
  res.json({ success: true, data: await updateBranding(req.tenant, req.body ?? {}) });
}