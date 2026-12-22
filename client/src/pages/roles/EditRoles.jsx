
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const permissionGroups = [
  {
    name: 'Dashboard',
    permissions: [
      { label: 'View Dashboard', value: 'dashboard.view' },
    ],
  },
  {
    name: 'Users',
    permissions: [
      { label: 'View Users', value: 'users.view' },
      { label: 'Create Users', value: 'users.create' },
      { label: 'Edit Users', value: 'users.edit' },
      { label: 'Delete Users', value: 'users.delete' },
    ],
  },
  {
    name: 'Roles & Permissions',
    permissions: [
      { label: 'View Roles', value: 'roles.view' },
      { label: 'Create Roles', value: 'roles.create' },
      { label: 'Edit Roles', value: 'roles.edit' },
      { label: 'Delete Roles', value: 'roles.delete' },
    ],
  },
  {
    name: 'Audit Logs',
    permissions: [
      { label: 'View Audit Logs', value: 'audit.view' },
      { label: 'Export Audit Logs', value: 'audit.export' },
    ],
  },
  {
    name: 'Settings',
    permissions: [
      { label: 'View Settings', value: 'settings.view' },
      { label: 'Edit Settings', value: 'settings.edit' },
    ],
  },
];

function EditRoles() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [role, setRole] = useState(() => {
    const savedRoles = JSON.parse(
      localStorage.getItem('tenantos_roles') || '[]'
    );

    return savedRoles.find((item) => String(item.id) === id) || null;
  });

  const [name, setName] = useState(role?.name || '');
  const [description, setDescription] = useState(
    role?.description || ''
  );
  const [selectedPermissions, setSelectedPermissions] = useState(
    role?.permissions || []
  );
  const [error, setError] = useState('');

  const allPermissions = permissionGroups.flatMap((group) =>
    group.permissions.map((permission) => permission.value)
  );

  const handlePermissionChange = (permission) => {
    setSelectedPermissions((previous) =>
      previous.includes(permission)
        ? previous.filter((item) => item !== permission)
        : [...previous, permission]
    );
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError('Please enter a role name.');
      return;
    }

    const savedRoles = JSON.parse(
      localStorage.getItem('tenantos_roles') || '[]'
    );

    const duplicate = savedRoles.some(
      (item) =>
        String(item.id) !== id &&
        item.name.toLowerCase() === name.trim().toLowerCase()
    );

    if (duplicate) {
      setError('A role with this name already exists.');
      return;
    }

    const updatedRoles = savedRoles.map((item) =>
      String(item.id) === id
        ? {
            ...item,
            name: name.trim(),
            description: description.trim(),
            permissions: selectedPermissions,
          }
        : item
    );

    localStorage.setItem(
      'tenantos_roles',
      JSON.stringify(updatedRoles)
    );

    navigate('/roles');
  };

  if (!role) {
    return (
      <div className="min-h-screen bg-[#f5f6fa] p-8">
        <h2 className="text-xl font-bold text-slate-800">
          Role not found
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          This role could not be found in saved roles.
        </p>
        <button
          onClick={() => navigate('/roles')}
          className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-white"
        >
          Back to Roles
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f6fa] p-5 md:p-8">
      <div className="mx-auto max-w-4xl">
        <button
          onClick={() => navigate('/roles')}
          className="mb-5 text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          ← Back to Roles
        </button>

        <div className="mb-7">
          <h1 className="text-2xl font-bold text-slate-900">
            Edit Role
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Update role information and manage its permissions.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-bold text-slate-800">
              Basic Information
            </h2>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Role Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  placeholder="Enter role name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  placeholder="Describe this role"
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Permissions
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Choose what this role is allowed to access.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedPermissions(
                    selectedPermissions.length === allPermissions.length
                      ? []
                      : allPermissions
                  )
                }
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                {selectedPermissions.length === allPermissions.length
                  ? 'Deselect All'
                  : 'Select All'}
              </button>
            </div>

            <div className="space-y-5">
              {permissionGroups.map((group) => (
                <div
                  key={group.name}
                  className="rounded-lg border border-slate-100 p-4"
                >
                  <h3 className="mb-3 font-semibold text-slate-800">
                    {group.name}
                  </h3>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {group.permissions.map((permission) => (
                      <label
                        key={permission.value}
                        className="flex cursor-pointer items-center gap-3 text-sm text-slate-600"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPermissions.includes(
                            permission.value
                          )}
                          onChange={() =>
                            handlePermissionChange(permission.value)
                          }
                          className="h-4 w-4 accent-indigo-600"
                        />
                        {permission.label}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {error && (
            <p className="text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/roles')}
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditRoles;
