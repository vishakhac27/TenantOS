
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const permissionGroups = [
  {
    category: 'Dashboard',
    permissions: [
      { id: 'dashboard.view', label: 'View Dashboard' },
    ],
  },
  {
    category: 'Users',
    permissions: [
      { id: 'users.view', label: 'View Users' },
      { id: 'users.create', label: 'Create Users' },
      { id: 'users.edit', label: 'Edit Users' },
      { id: 'users.delete', label: 'Delete Users' },
    ],
  },
  {
    category: 'Roles & Permissions',
    permissions: [
      { id: 'roles.view', label: 'View Roles' },
      { id: 'roles.create', label: 'Create Roles' },
      { id: 'roles.edit', label: 'Edit Roles' },
      { id: 'roles.delete', label: 'Delete Roles' },
    ],
  },
  {
    category: 'Audit Logs',
    permissions: [
      { id: 'audit.view', label: 'View Audit Logs' },
      { id: 'audit.export', label: 'Export Audit Logs' },
    ],
  },
  {
    category: 'Settings',
    permissions: [
      { id: 'settings.view', label: 'View Settings' },
      { id: 'settings.edit', label: 'Edit Settings' },
    ],
  },
];

function CreateRole() {
  const navigate = useNavigate();

  const [roleName, setRoleName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [error, setError] = useState('');

  const allPermissions = permissionGroups.flatMap(
    (group) => group.permissions.map((permission) => permission.id)
  );

  const togglePermission = (permissionId) => {
    setSelectedPermissions((previous) =>
      previous.includes(permissionId)
        ? previous.filter((id) => id !== permissionId)
        : [...previous, permissionId]
    );
  };

  const toggleGroup = (group) => {
    const groupIds = group.permissions.map((permission) => permission.id);

    const allSelected = groupIds.every((id) =>
      selectedPermissions.includes(id)
    );

    if (allSelected) {
      setSelectedPermissions((previous) =>
        previous.filter((id) => !groupIds.includes(id))
      );
    } else {
      setSelectedPermissions((previous) =>
        [...new Set([...previous, ...groupIds])]
      );
    }
  };

  const handleSelectAll = () => {
    if (selectedPermissions.length === allPermissions.length) {
      setSelectedPermissions([]);
    } else {
      setSelectedPermissions(allPermissions);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!roleName.trim()) {
      setError('Please enter a role name.');
      return;
    }

    const existingRoles = JSON.parse(
      localStorage.getItem('tenantos_roles') || '[]'
    );

   const defaultRoleNames = [
  "Admin",
  "Sales Manager",
  "Contractor",
  "Worker",
  "Finance Admin",
  "Team Lead",
];

const allExistingRoles = [
  ...defaultRoleNames,
  ...existingRoles.map((role) => role.name),
];

const duplicate = allExistingRoles.some(
  (name) => name.toLowerCase() === roleName.trim().toLowerCase()
);

    if (duplicate) {
      setError('A role with this name already exists.');
      return;
    }

    const newRole = {
      id: Date.now(),
      name: roleName.trim(),
      description: description.trim(),
      users: 0,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      status: 'Active',
      permissions: selectedPermissions,
    };

    localStorage.setItem(
      'tenantos_roles',
      JSON.stringify([...existingRoles, newRole])
    );

    navigate('/roles');
  };

  return (
    <div className="min-h-screen bg-[#f5f6fa] p-5 md:p-8">

      {/* PAGE HEADER */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate('/roles')}
            className="mb-3 text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            ← Back to Roles
          </button>

          <h1 className="text-2xl font-bold text-slate-900">
            Create New Role
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Define a role and assign permissions to control access.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mx-auto max-w-5xl">

        {/* BASIC INFORMATION */}
        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Basic Information
          </h2>

          <p className="mb-6 mt-1 text-sm text-slate-500">
            Enter the basic details for this role.
          </p>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Role Name <span className="text-rose-500">*</span>
            </label>

            <input
              type="text"
              value={roleName}
              onChange={(e) => {
                setRoleName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Sales Manager"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the responsibilities of this role..."
              rows="3"
              className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {error && (
            <p className="mt-3 text-sm font-medium text-rose-600">
              {error}
            </p>
          )}
        </section>

        {/* PERMISSIONS */}
        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Permissions
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Select what this role is allowed to access.
              </p>
            </div>

            <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
              {selectedPermissions.length} / {allPermissions.length} selected
            </span>
          </div>

          <div className="my-5 flex items-center justify-between rounded-lg bg-slate-50 p-4">
            <span className="text-sm font-semibold text-slate-700">
              Select all permissions
            </span>

            <input
              type="checkbox"
              checked={selectedPermissions.length === allPermissions.length}
              onChange={handleSelectAll}
              className="h-4 w-4 accent-indigo-600"
            />
          </div>

          <div className="space-y-4">
            {permissionGroups.map((group) => {
              const groupIds = group.permissions.map(
                (permission) => permission.id
              );

              const groupSelected = groupIds.every((id) =>
                selectedPermissions.includes(id)
              );

              return (
                <div
                  key={group.category}
                  className="overflow-hidden rounded-lg border border-slate-200"
                >
                  <div className="flex items-center justify-between bg-slate-50 px-5 py-4">
                    <h3 className="text-sm font-bold text-slate-800">
                      {group.category}
                    </h3>

                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-indigo-600">
                      Select all
                      <input
                        type="checkbox"
                        checked={groupSelected}
                        onChange={() => toggleGroup(group)}
                        className="h-4 w-4 accent-indigo-600"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 p-5 sm:grid-cols-2">
                    {group.permissions.map((permission) => (
                      <label
                        key={permission.id}
                        className="flex cursor-pointer items-center gap-3 text-sm text-slate-600 hover:text-indigo-600"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPermissions.includes(permission.id)}
                          onChange={() => togglePermission(permission.id)}
                          className="h-4 w-4 accent-indigo-600"
                        />

                        {permission.label}
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* FORM ACTIONS */}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/roles')}
            className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
          >
            + Create Role
          </button>
        </div>

      </form>
    </div>
  );
}

export default CreateRole;
