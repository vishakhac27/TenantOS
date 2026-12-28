import { updateBranding, updateLogo, removeLogo, publicBranding } from '../../services/tenant/brandingService.js';

export function getBranding(req, res) {
  const { name, subdomain, branding } = req.tenant;
  res.json({ success: true, data: { name, subdomain, branding: publicBranding(branding) } });
}

export async function update(req, res) {
  res.json({ success: true, data: await updateBranding(req.tenant, req.body ?? {}) });
}

export async function uploadLogo(req, res) {
  res.json({ success: true, data: await updateLogo(req.tenant, req.file) });
}

export async function deleteLogo(req, res) {
  res.json({ success: true, data: await removeLogo(req.tenant) });
}