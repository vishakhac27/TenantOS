
import { createTenantService } from '../service/tenantService.js';
import { createAdminUserService } from '../service/authService.js';
import { loginUserService } from '../service/authService.js';
import { getTenantBySubdomainService } from '../service/tenantService.js';
import { generateAccessToken } from '../utils/generateToken.js';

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


export async function loginUser(req, res) {
  try {
    const { email, password, subdomain } = req.body ?? {};

    if (!email || !password || !subdomain) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_FIELDS',
          message: 'Email, password and subdomain are required',
        },
      });
    }

    // Find tenant using the supplied subdomain
    const tenant = await getTenantBySubdomainService(subdomain);

    if (!tenant || tenant.status !== 'active') {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    }

    // Verify user credentials in that tenant's database
    const user = await loginUserService(tenant, {
      email,
      password,
    });

    const accessToken = generateAccessToken(
  user._id,
  tenant._id
);

    return res.status(200).json({
  success: true,
  message: 'Login successful',
  data: {
    accessToken,
    tokenType: 'Bearer',
    expiresIn: '15m',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      roleId: user.roleId,
      isOwner: user.isOwner,
    },
  },
});

  } catch (error) {
  console.error('LOGIN ERROR:', error.message);
  console.error(error.stack);

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL',
      message: error.message,
    },
  });
}

    console.error(error);

    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL',
        message: 'Something went wrong',
      },
    });
  }


export async function getCurrentUser(req, res) {
  try {
    const User = req.db.model('User');

    const user = await User.findById(req.auth.userId)
      .populate('roleId', 'name permissions');

    if (!user || user.status !== 'active') {
      return res.status(401).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'User account is unavailable',
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: { user },
    });

  } catch (error) {
    console.error('GET CURRENT USER ERROR:', error);

    return res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL',
        message: 'Something went wrong',
      },
    });
  }
}
