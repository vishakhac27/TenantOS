import { useNavigate } from 'react-router-dom';
import { useState } from "react";

const initialRoles = [
  { id: 1, name: "Admin", description: "Full system access", users: 12, date: "Dec 15, 2026", status: "Active" },
  { id: 2, name: "Sales Manager", description: "Access to sales data", users: 8, date: "Dec 14, 2026", status: "Active" },
  { id: 3, name: "Contractor", description: "Access to contract details", users: 5, date: "Dec 12, 2026", status: "Terminated" },
  { id: 4, name: "Worker", description: "Working staff access", users: 24, date: "Dec 10, 2026", status: "Pending" },
  { id: 5, name: "Finance Admin", description: "Finance access", users: 6, date: "Dec 08, 2026", status: "Active" },
  { id: 6, name: "Team Lead", description: "Team management access", users: 10, date: "Dec 05, 2026", status: "Active" },
];

function RoleManagement() {
    const navigate = useNavigate();
    const [statusFilter, setStatusFilter] = useState("All");
 const [roles, setRoles] = useState(() => {
  const savedRoles = JSON.parse(
    localStorage.getItem('tenantos_roles') || '[]'
  );

  const isInitialized = localStorage.getItem(
    'tenantos_roles_initialized'
  );

  if (!isInitialized) {
    const mergedRoles = [
      ...initialRoles,
      ...savedRoles.filter(
        (saved) =>
          !initialRoles.some(
            (defaultRole) =>
              String(defaultRole.id) === String(saved.id)
          )
      ),
    ];

    localStorage.setItem(
      'tenantos_roles',
      JSON.stringify(mergedRoles)
    );

    localStorage.setItem('tenantos_roles_initialized', 'true');

    return mergedRoles;
  }

  return savedRoles;
});
  const [search, setSearch] = useState("");

  const [selectedRole, setSelectedRole] = useState(null);
  const handleDeleteRole = (role) => {
  // Protect the default Admin role
  if (role.name.toLowerCase() === "admin") {
    alert("The Admin role cannot be deleted.");
    return;
  }

  // Prevent deleting roles that have assigned users
  if (Number(role.users) > 0) {
    alert(
      `Cannot delete ${role.name} because ${role.users} users are assigned to this role.`
    );
    return;
  }

  const confirmDelete = window.confirm(
    `Are you sure you want to delete ${role.name}?`
  );

  if (!confirmDelete) return;

  const savedRoles = JSON.parse(
    localStorage.getItem("tenantos_roles") || "[]"
  );

  const updatedSavedRoles = savedRoles.filter(
    (item) => String(item.id) !== String(role.id)
  );

  localStorage.setItem(
    "tenantos_roles",
    JSON.stringify(updatedSavedRoles)
  );

  setRoles(updatedSavedRoles);
};

 const filteredRoles = roles.filter((role) => {
  const matchesSearch =
    role.name.toLowerCase().includes(search.toLowerCase()) ||
    (role.description || "").toLowerCase().includes(search.toLowerCase());

  const matchesStatus =
    statusFilter === "All" || role.status === statusFilter;

  return matchesSearch && matchesStatus;
});

  const activeRoles = roles.filter((role) => role.status === "Active").length;
  const assignedUsers = roles.reduce((total, role) => total + role.users, 0);
  const pendingRoles = roles.filter((role) => role.status === "Pending").length;

  return (
    <div className="flex min-h-screen bg-[#f5f6fa] text-slate-800">

      {/* SIDEBAR */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#111827] text-white md:flex">
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-7">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 font-bold">
            T
          </div>
          <span className="text-xl font-bold tracking-wide">TenantOS</span>
        </div>

        <div className="px-5 py-8">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Main Menu
          </p>

          {[
            ["▦", "Dashboard"],
            ["♙", "Users"],
            ["⬡", "Roles & Permissions"],
            ["◷", "Audit Log"],
          ].map(([icon, label]) => (
            <button
              key={label}
              className={`mb-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
                label === "Roles & Permissions"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/30"
                  : "text-slate-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-lg">{icon}</span>
              {label}
            </button>
          ))}

          <p className="mb-4 mt-10 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Configurations
          </p>

          {[
            ["⚙", "Settings"],
            ["▤", "Billing"],
          ].map(([icon, label]) => (
            <button
              key={label}
              className="mb-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <span className="text-lg">{icon}</span>
              {label}
            </button>
          ))}
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500 font-semibold">
              A
            </div>
            <div>
              <p className="text-sm font-semibold">Admin User</p>
              <p className="text-xs text-slate-400">Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1">

        {/* TOP NAVBAR */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div className="w-full max-w-md">
           <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
  <input
    type="text"
    placeholder="⌕  Search roles..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 sm:w-64"
  />

  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400"
  >
    <option value="All">All Statuses</option>
    <option value="Active">Active</option>
    <option value="Pending">Pending</option>
    <option value="Inactive">Inactive</option>
  </select>
</div>
          </div>

          <div className="ml-4 flex items-center gap-5">
            <button className="text-xl text-slate-500" aria-label="Notifications">
              ♧
            </button>
            <button className="hidden text-sm font-medium text-slate-600 sm:block">
              Help & Docs
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="p-5 md:p-8">

          {/* HEADING */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Roles & Permissions
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage access control and user roles across your organization.
              </p>
            </div>

            <div className="flex gap-3">
              <button className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm hover:bg-slate-50">
                ↓ Export
              </button>
              <button 
                onClick={() => navigate('/roles/create')}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700">
                + Create Role
              </button>
            </div>
          </div>

          {/* STATISTICS + QUICK ACTIONS */}
          <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-4">

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-3">
              {[
                { label: "Total Roles", value: roles.length, icon: "⬡", color: "bg-indigo-50 text-indigo-600" },
                { label: "Assigned Users", value: assignedUsers, icon: "♙", color: "bg-blue-50 text-blue-600" },
                { label: "Pending Reviews", value: pendingRoles, icon: "◷", color: "bg-amber-50 text-amber-600" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg text-xl ${stat.color}`}>
                    {stat.icon}
                  </div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <h2 className="mt-1 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </h2>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-sm font-bold text-slate-800">
                Quick Actions
              </h3>
              <button className="mb-3 flex w-full items-center justify-between rounded-lg border border-slate-100 p-3 text-left hover:bg-slate-50">
                <div>
                  <p className="text-sm font-semibold">Use Template</p>
                  <p className="text-xs text-slate-400">Start from preset roles</p>
                </div>
                <span>›</span>
              </button>
              <button className="flex w-full items-center justify-between rounded-lg border border-slate-100 p-3 text-left hover:bg-slate-50">
                <div>
                  <p className="text-sm font-semibold">Import Roles</p>
                  <p className="text-xs text-slate-400">Import from CSV</p>
                </div>
                <span>›</span>
              </button>
            </div>
          </div>

          {/* ROLES TABLE */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-slate-900">All Roles</h2>
                <p className="mt-1 text-xs text-slate-400">
                  View and manage organization roles
                </p>
              </div>

              <input
                type="text"
                placeholder="⌕  Search roles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 sm:w-64"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Role Name</th>
                    <th className="px-5 py-4">Description</th>
                    <th className="px-5 py-4">Users</th>
                    <th className="px-5 py-4">Created At</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRoles.map((role) => (
                    <tr key={role.id} className="transition hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 font-bold text-indigo-600">
                            {role.name.charAt(0)}
                          </div>
                          <span className="text-sm font-semibold text-slate-800">
                            {role.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {role.description}
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-slate-600">
                        {role.users}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {role.date}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          role.status === "Active"
                            ? "bg-emerald-50 text-emerald-700"
                            : role.status === "Pending"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                        }`}>
                          {role.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button
  onClick={() => setSelectedRole(role)}
  className="rounded-md px-3 py-1 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
  title="View Role"
>
  View
</button>
                        <button
  onClick={() => navigate(`/roles/${role.id}/edit`)}
  className="rounded-md px-3 py-1 text-lg text-slate-400 hover:bg-slate-100"
  title="Edit Role"
>
  ✎
</button>
<button
  onClick={() => handleDeleteRole(role)}
  className="rounded-md px-3 py-1 text-sm font-medium text-red-500 hover:bg-red-50"
  title="Delete Role"
>
  Delete
</button>
                      </td>
                    </tr>
                  ))}

                  {filteredRoles.length === 0 && (
                    <tr>
                      <td colSpan="6" className="px-5 py-10 text-center text-sm text-slate-400">
                        No roles found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
              Showing {filteredRoles.length} of {roles.length} roles
            </div>
          </section>
        </div>
      </main>
      {selectedRole && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">
          Role Details
        </h2>

        <button
          onClick={() => setSelectedRole(null)}
          className="text-xl text-slate-400 hover:text-slate-700"
        >
          ✕
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <p className="text-xs font-medium text-slate-400">Role Name</p>
          <p className="font-semibold text-slate-800">
            {selectedRole.name}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-400">Description</p>
          <p className="text-sm text-slate-700">
            {selectedRole.description || "No description available"}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-400">Assigned Users</p>
          <p className="text-sm text-slate-700">
            {selectedRole.users}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-400">Created At</p>
          <p className="text-sm text-slate-700">
            {selectedRole.date}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-400">Status</p>
          <p className="text-sm text-slate-700">
            {selectedRole.status}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-400">Permissions</p>
          {selectedRole.permissions?.length > 0 ? (
            <ul className="mt-1 list-inside list-disc text-sm text-slate-700">
              {selectedRole.permissions.map((permission, index) => (
                <li key={index}>{permission}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">
              No permissions added
            </p>
          )}
        </div>
      </div>

      <button
        onClick={() => setSelectedRole(null)}
        className="mt-6 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Close
      </button>
    </div>
  </div>
)}
    </div>
  );
}

export default RoleManagement;
