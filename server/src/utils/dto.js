export const toUserDto = (user, roleName = '') => ({
  id: user._id,
  name: user.name,
  email: user.email,
  roleId: user.roleId,
  roleName,
  isOwner: user.isOwner,
  status: user.status,
  createdAt: user.createdAt,
});

export const toRoleBrief = (role) => ({ id: role._id, name: role.name, permissions: role.permissions });

// Shown to the person who just registered the company
export function toPublicTenant(tenant) {
  const t = typeof tenant.toObject === 'function' ? tenant.toObject() : tenant;
  return {
    id: t._id,
    name: t.name,
    subdomain: t.subdomain,
    status: t.status,
    plan: t.plan,
    profile: t.profile,
    branding: {
      logoUrl: t.branding?.logoUrl ?? '',
      primaryColor: t.branding?.primaryColor,
      secondaryColor: t.branding?.secondaryColor,
    },
    createdAt: t.createdAt,
  };
}

// The public lookup shows almost nothing
export const toTenantSummary = (tenant) => ({
  id: tenant._id,
  name: tenant.name,
  subdomain: tenant.subdomain,
  status: tenant.status,
});