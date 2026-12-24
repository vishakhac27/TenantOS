export function getBranding(req, res) {
  const { name, subdomain, branding } = req.tenant;
  res.json({ success: true, data: { name, subdomain, branding } });
}