import { useEffect, useState } from "react";
import { Page, Stats } from "../../components/common/ui";
import { platformApiRequest } from "../../services/api";

const initialForm = { name: "", subdomain: "", adminName: "", adminEmail: "", adminPassword: "" };

const inputs = [
  { name: "name", label: "Company Name", placeholder: "Enter company name" },
  {
    name: "subdomain", label: "Subdomain", placeholder: "example", minLength: 3, maxLength: 30,
    pattern: "[a-z0-9]+(-[a-z0-9]+)*",
    title: "Use 3–30 lowercase letters, numbers or hyphens. Do not start or end with a hyphen.",
  },
  { name: "adminName", label: "Admin Name", placeholder: "Enter admin name" },
  { name: "adminEmail", label: "Admin Email", placeholder: "admin@company.com", type: "email" },
  { name: "adminPassword", label: "Admin Password", placeholder: "Create admin password", type: "password" },
];

export default function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updating, setUpdating] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchTenants = async () => {
    try {
      setError("");
      const response = await platformApiRequest("/platform/tenants");
      setTenants(response.data.tenants || []);
    } catch (err) {
      setError(err.message || "Failed to load tenants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "subdomain" ? value.toLowerCase().replace(/[^a-z0-9-]/g, "") : value,
    }));
  };

  const closeForm = () => {
    setShowForm(false);
    setForm(initialForm);
    setError("");
  };

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    try {
      setCreating(true);
      setError("");
      setSuccess("");
      const response = await platformApiRequest("/platform/tenants", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          subdomain: form.subdomain.trim(),
          profile: {},
          admin: {
            name: form.adminName.trim(),
            email: form.adminEmail.trim().toLowerCase(),
            password: form.adminPassword,
          },
        }),
      });
      setSuccess(`${response.data.tenant.name} registered successfully.`);
      closeForm();
      await fetchTenants();
    } catch (err) {
      setError(err.message || "Failed to register tenant");
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (tenant) => {
    const status = tenant.status === "active" ? "suspended" : "active";
    if (status === "suspended" && !window.confirm(`Suspend ${tenant.name}?`)) return;
    try {
      setUpdating(tenant.id);
      setError("");
      setSuccess("");
      const response = await platformApiRequest(`/platform/tenants/${tenant.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setTenants((prev) => prev.map((t) => (t.id === tenant.id ? response.data.tenant : t)));
    } catch (err) {
      setError(err.message || "Failed to update tenant status");
    } finally {
      setUpdating(null);
    }
  };

  const query = search.trim().toLowerCase();
  const visible = tenants.filter(
    (t) =>
      (filter === "all" || t.status === filter) &&
      [t.name, t.subdomain, t.contactEmail].some((v) => (v || "").toLowerCase().includes(query))
  );
  const count = (status) => tenants.filter((t) => t.status === status).length;

  return (
    <Page title="Tenants" note="Register, activate or suspend companies.">
      <Stats items={[["Total", tenants.length], ["Active", count("active")], ["Suspended", count("suspended")]]} />

      {error && <p role="alert" style={{ color: "#b4233c" }}>{error}</p>}
      {success && <p role="status" style={{ color: "#087a4b" }}>{success}</p>}

      {showForm && (
        <div className="db-card" style={{ marginBottom: 16 }}>
          <h2>Register New Company</h2>
          <form className="pn-form pn-grid" onSubmit={handleCreateTenant}>
            {inputs.map(({ label, ...input }) => (
              <label key={input.name}>
                {label}
                <input {...input} value={form[input.name]} onChange={handleInputChange} required />
              </label>
            ))}
            <div className="pn-actions">
              <button type="button" className="pn-cancel" onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" className="pn-btn" disabled={creating}>
                {creating ? "Registering..." : "Register Company"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="db-card db-scroll">
        <div className="pn-tools">
          <input type="search" placeholder="Search companies..." aria-label="Search companies" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
          <span>{visible.length} of {tenants.length}</span>
          {!showForm && (
            <button type="button" className="pn-btn" onClick={() => { setShowForm(true); setError(""); setSuccess(""); }}>
              + Add Tenant
            </button>
          )}
        </div>

        <table>
          <thead>
            <tr>
              <th>Company</th><th>Subdomain</th><th>Admin Email</th><th>Plan</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((t) => (
              <tr key={t.id}>
                <td><strong style={{ display: "inline", fontSize: 13 }}>{t.name}</strong></td>
                <td>{t.subdomain}</td>
                <td>{t.contactEmail || "-"}</td>
                <td>{t.plan}</td>
                <td><span className={`db-tag ${t.status}`}>{t.status}</span></td>
                <td>
                  <button type="button" className={`pn-link ${t.status === "active" ? "danger" : ""}`} disabled={updating === t.id} onClick={() => handleStatusChange(t)}>
                    {updating === t.id ? "Updating..." : t.status === "active" ? "Suspend" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
            {!visible.length && (
              <tr><td colSpan="6">{loading ? "Loading tenants..." : "No tenants found."}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Page>
  );
}
