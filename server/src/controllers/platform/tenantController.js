import {
  createTenantService,
  getTenantBySubdomainService,
} from '../../service/tenantService.js';

export async function createTenant(req, res) {
  const { name, subdomain, contactEmail, profile } = req.body ?? {};

  try {
    const tenant = await createTenantService({
      name,
      subdomain,
      contactEmail,
      profile,
    });

    return res.status(201).json({
      success: true,
      data: { tenant },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'SUBDOMAIN_TAKEN',
          message: 'This subdomain is already taken',
        },
      });
    }

    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please check the input fields',
          details: Object.values(err.errors).map((e) => ({
            field: e.path,
            message: e.message,
          })),
        },
      });
    }

    console.error(err);

    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL',
        message: 'Something went wrong',
      },
    });
  }
}

export async function getTenantBySubdomain(req, res) {
  try {
    const tenant = await getTenantBySubdomainService(
      req.params.subdomain
    );

    if (!tenant) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'TENANT_NOT_FOUND',
          message: 'No company with this subdomain',
        },
      });
    }

    return res.json({
      success: true,
      data: { tenant },
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL',
        message: 'Something went wrong',
      },
    });
  }
}