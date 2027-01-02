import { useEffect, useState } from "react";
import { Page, Stats } from "../../components/common/ui";
import { platformApiRequest } from "../../services/api";

const emptyForm = { code: "", name: "", description: "", priceMonthly: "", maxUsers: "", highlights: "", sortOrder: "0" };

const inputs = [
  { name: "code", label: "Plan Code", placeholder: "e.g. pro", required: true },
  { name: "name", label: "Plan Name", placeholder: "e.g. Professional", minLength: 2, maxLength: 40, required: true },
  { name: "priceMonthly", label: "Monthly Price", type: "number", min: 0, max: 100000000, required: true },
  { name: "maxUsers", label: "Maximum Users", type: "number", min: 1, max: 100000, required: true },
  { name: "sortOrder", label: "Sort Order", type: "number", min: 0, max: 1000 },
];

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingCode, setEditingCode] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchPlans = async () => {
    try {
      setError("");
      const response = await platformApiRequest("/platform/plans");
      setPlans(response.data.plans || []);
    } catch (err) {
      setError(err.message || "Unable to load plans");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingCode(null);
    setShowForm(false);
  };

  const openForm = (plan) => {
    setForm(
      plan
        ? {
            code: plan.code,
            name: plan.name,
            description: plan.description || "",
            priceMonthly: String(plan.priceMonthly),
            maxUsers: String(plan.maxUsers),
            highlights: (plan.highlights || []).join("\n"),
            sortOrder: String(plan.sortOrder ?? 0),
          }
        : emptyForm
    );
    setEditingCode(plan?.code || null);
    setShowForm(true);
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const savePlan = (code, body) =>
    platformApiRequest(code ? `/platform/plans/${encodeURIComponent(code)}` : "/platform/plans", {
      method: code ? "PATCH" : "POST",
      body: JSON.stringify(body),
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const highlights = form.highlights.split("\n").map((h) => h.trim()).filter(Boolean);
    if (highlights.length > 10) return setError("Add no more than 10 highlights.");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      priceMonthly: Number(form.priceMonthly),
      maxUsers: Number(form.maxUsers),
      highlights,
      sortOrder: Number(form.sortOrder || 0),
    };

    try {
      setSaving(true);
      setError("");
      await savePlan(editingCode, editingCode ? payload : { ...payload, code: form.code.trim().toLowerCase() });
      setMessage(editingCode ? "Plan updated successfully." : "Plan created successfully.");
      resetForm();
      await fetchPlans();
    } catch (err) {
      setError(err.message || "Unable to save plan");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (plan) => {
    if (plan.isActive && !window.confirm(`Deactivate ${plan.name}?`)) return;
    try {
      setError("");
      setMessage("");
      await savePlan(plan.code, { isActive: !plan.isActive });
      setMessage("Plan status updated successfully.");
      await fetchPlans();
    } catch (err) {
      setError(err.message || "Unable to update plan status");
    }
  };

  return (
    <Page title="Plans" note="Manage Free, Pro and Enterprise plans.">
      <Stats
        items={[
          ["Total Plans", plans.length],
          ["Active Plans", plans.filter((p) => p.isActive).length],
          ["Companies", plans.reduce((total, p) => total + Number(p.tenantCount || 0), 0)],
        ]}
      />

      {error && <p className="pl-alert error" role="alert">{error}</p>}
      {message && <p className="pl-alert" role="status">{message}</p>}

      <div className="pl-head">
        <h2>Available Plans</h2>
        {!showForm && (
          <button type="button" className="pn-btn" onClick={() => openForm()}>+ Add Plan</button>
        )}
      </div>

      {showForm && (
        <div className="db-card pl-form-card">
          <h2>{editingCode ? "Edit Plan" : "Create Plan"}</h2>
          <form className="pl-form" onSubmit={handleSubmit}>
            {inputs.map(({ label, ...input }) => (
              <label key={input.name}>
                {label}
                <input {...input} value={form[input.name]} onChange={handleChange} disabled={input.name === "code" && Boolean(editingCode)} />
              </label>
            ))}
            <label className="wide">
              Description
              <textarea name="description" rows="2" maxLength={300} value={form.description} onChange={handleChange} placeholder="Describe this plan" />
            </label>
            <label className="wide">
              Highlights (one per line, maximum 10)
              <textarea name="highlights" rows="4" value={form.highlights} onChange={handleChange} placeholder={"User management\nCustom branding\nPriority support"} />
            </label>
            <div className="pl-actions wide">
              <button type="button" className="pl-outline" onClick={resetForm} disabled={saving}>Cancel</button>
              <button type="submit" className="pn-btn" disabled={saving}>
                {saving ? "Saving..." : editingCode ? "Update Plan" : "Create Plan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading && <p>Loading plans...</p>}
      {!loading && !plans.length && <div className="db-card"><p>No plans found.</p></div>}

      <div className="pl-grid">
        {plans.map((plan) => (
          <div key={plan.code} className={`db-card pl-card ${plan.isActive ? "" : "off"}`}>
            <div className="pl-top">
              <h2>{plan.name}</h2>
              <span className={`db-tag ${plan.isActive ? "active" : ""}`}>{plan.isActive ? "Active" : "Inactive"}</span>
            </div>
            <p>{plan.description}</p>
            <div className="pl-price">{plan.currency} {plan.priceMonthly}<span> / month</span></div>
            <p>Up to {plan.maxUsers} users · {plan.tenantCount || 0} companies</p>
            <ul>
              {(plan.highlights || []).map((h, i) => <li key={i}>{h}</li>)}
            </ul>
            <div className="pl-actions">
              <button type="button" className="pl-outline" onClick={() => openForm(plan)}>Edit</button>
              <button type="button" className={plan.isActive ? "pl-outline danger" : "pn-btn"} onClick={() => toggleStatus(plan)}>
                {plan.isActive ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}