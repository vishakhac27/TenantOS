export default function can(action, resource) {
  const needed = `${resource}:${action}`;

  return (req, res, next) => {
    const role = req.role;
    const isSystemAdmin = role?.name === 'Admin' && role?.isSystem === true;
    const permissions = Array.isArray(role?.permissions) ? role.permissions : [];

    if (
      isSystemAdmin ||
      permissions.includes('*') ||
      permissions.includes(`${resource}:*`) ||
      permissions.includes(needed)
    ) {
      return next();
    }

    return res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'You do not have permission to do this' },
    });
  };
}
