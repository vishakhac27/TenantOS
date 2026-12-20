import { resolveTenantFromRequest } from '../multitenancy/tenantResolver.js';
import { getTenantDb } from '../multitenancy/tenantConnection.js';

export default async function tenantMiddleware(req, res, next) {
  try {
    const { tenant, failure } = await resolveTenantFromRequest(req);

    if (failure) {
      return res.status(failure.status).json({
        success: false,
        error: { code: failure.code, message: failure.message },
      });
    }

    req.tenant = tenant;
    req.db = getTenantDb(tenant);
    return next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } });
  }
}