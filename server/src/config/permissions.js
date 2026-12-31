export const ALL_PERMISSIONS = [
  'member:read', 'member:invite', 'member:edit', 'member:delete',
  'role:read', 'role:create', 'role:edit', 'role:delete',
  'project:read', 'project:create', 'project:edit', 'project:delete',
  'branding:edit', 'billing:edit','feature:edit',
  'branding:edit', 'billing:edit', 'feature:edit',
  ];

export const MEMBER_PERMISSIONS = ['member:read', 'project:read', 'project:create'];
// Copied into every new company database at registration
export const DEFAULT_ROLES = [
  { name: 'Admin', permissions: ALL_PERMISSIONS, isSystem: true },
  { name: 'Member', permissions: MEMBER_PERMISSIONS, isSystem: true },
];

export function groupedPermissions() {
  const groups = {};
  for (const permission of ALL_PERMISSIONS) {
    const [resource, action] = permission.split(':');
    if (resource && action) {
      (groups[resource] ??= []).push(action);
    }
  }
  return groups;
}

