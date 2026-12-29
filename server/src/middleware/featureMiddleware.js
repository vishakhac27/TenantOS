import { resolveFeatures } from '../config/features.js';

export default function requireFeature(name) {
  return (req, res, next) => {
    if (resolveFeatures(req.tenant.features)[name]) return next();

    return res.status(403).json({
      success: false,
      error: { code: 'FEATURE_DISABLED', message: 'This feature is not enabled for your company' },
    });
  };
}