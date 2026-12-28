import * as featureService from '../../services/tenant/featureService.js';

export function get(req, res) {
  res.json({ success: true, data: featureService.getFeatures(req.tenant) });
}

export async function update(req, res) {
  res.json({ success: true, data: await featureService.updateFeatures(req.tenant, req.body ?? {}) });
}