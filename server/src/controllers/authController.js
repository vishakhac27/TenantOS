
import { createTenantService } from '../service/tenantService.js';
import { createAdminUserService } from '../service/authService.js';

export async function registerTenant(req, res) {
  try {
    const {
      companyName,
      subdomain,
      name,
      email,
      password,
    } = req.body ?? {};

    // Create tenant and initialize default roles
    const tenant = await createTenantService({
      name: companyName,
      subdomain,
      contactEmail: email,
    });

    // Create the first Admin user
    const user = await createAdminUserService(tenant, {
      name,
      email,
      password,
    });

    return res.status(201).json({
      success: true,
      message: 'Company registered successfully',
      data: {
        tenant,
        user,
      },
    });

  } catch (error) {
    console.error(error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Subdomain or email already exists',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Registration failed',
    });
  }
}
