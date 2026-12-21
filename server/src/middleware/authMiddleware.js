
import jwt from 'jsonwebtoken';

export default async function authMiddleware(req, res, next) {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_MISSING',
          message: 'Authentication token is required',
        },
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET
    );

    // Check tenant identity
    if (!req.tenant || decoded.tenantId !== req.tenant._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'TENANT_MISMATCH',
          message: 'You cannot access this tenant',
        },
      });
    }

    // Attach authenticated user information
    req.auth = {
      userId: decoded.userId,
      tenantId: decoded.tenantId,
    };

    return next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid or expired authentication token',
      },
    });
  }
}
