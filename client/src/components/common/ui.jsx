import { useEffect, useState } from "react";
import "../../pages/dashboard/Dashboard.css";
import "./Panel.css";
import { apiRequest } from "../../services/api";

export const session = () => JSON.parse(localStorage.getItem("tenantos_session")) || {};
export const read = (key, fallback = []) => JSON.parse(localStorage.getItem(key)) ?? fallback;

export function useStored(key, fallback = []) {
  const [value, setValue] = useState(() => read(key, fallback));
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue];
}

export const Page = ({ title, note, children }) => (
  <div className="db">
    <h1>{title}</h1>
    <p>{note}</p>
    <div className="pn-body">{children}</div>
  </div>
);

export const Stats = ({ items }) => (
  <div className="db-stats">
    {items.map(([label, value]) => (
      <div className="db-card" key={label}><p>{label}</p><strong>{value}</strong></div>
    ))}
  </div>
);

// field: { name, label, type, options }
const Field = ({ field, value, onChange }) => (
  <label>
    {field.label}
    {field.options ? (
      <select value={value || field.options[0]} onChange={(e) => onChange(e.target.value)}>
        {field.options.map((o) => <option key={o}>{o}</option>)}
      </select>
    ) : (
      <input type={field.type || "text"} value={value || ""} required={!field.optional} onChange={(e) => onChange(e.target.value)} />
    )}
  </label>
);

export function Table({ storageKey, fields, readOnly }) {
  const [rows, setRows] = useStored(storageKey);
  const [draft, setDraft] = useState(null);

  const save = (e) => {
    e.preventDefault();
    const row = { ...Object.fromEntries(fields.map((f) => [f.name, draft[f.name] || f.options?.[0] || ""])), id: draft.id || Date.now() };
    setRows(draft.id ? rows.map((r) => (r.id === row.id ? row : r)) : [...rows, row]);
    setDraft(null);
  };

  return (
    <div className="db-card db-scroll">
      {!readOnly && !draft && <button className="pn-btn" onClick={() => setDraft({})}>+ Add</button>}
      {draft && (
        <form className="pn-form" onSubmit={save}>
          {fields.map((f) => (
            <Field key={f.name} field={f} value={draft[f.name]} onChange={(v) => setDraft({ ...draft, [f.name]: v })} />
          ))}
          <button className="pn-btn">Save</button>
          <button type="button" className="pn-link" onClick={() => setDraft(null)}>Cancel</button>
        </form>
      )}
      <table>
        <thead>
          <tr>{fields.map((f) => <th key={f.name}>{f.label}</th>)}{!readOnly && <th>Actions</th>}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              {fields.map((f) => <td key={f.name}>{r[f.name]}</td>)}
              {!readOnly && (
                <td>
                  <button className="pn-link" onClick={() => setDraft(r)}>Edit</button>
                  <button className="pn-link" onClick={() => window.confirm("Delete this record?") && setRows(rows.filter((x) => x.id !== r.id))}>Delete</button>
                </td>
              )}
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={fields.length + 1}>Nothing here yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}


export function SettingsForm({
  storageKey,
  fields,
  apiEndpoint,
  apiFieldMap,
  onSaved,
}) {
  const [saved, setSaved] = useStored(storageKey, {});
  const [draft, setDraft] = useState(saved);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!apiEndpoint) return;

    let cancelled = false;

    const fetchSettings = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest(apiEndpoint);
        const data = response?.data?.branding || {};

        const mapped = apiFieldMap
          ? Object.fromEntries(
              Object.entries(apiFieldMap).map(([formField, apiField]) => [
                formField,
                data[apiField] ?? "",
              ])
            )
          : data;

        if (!cancelled) {
          setDraft(mapped);
          setSaved(mapped);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load settings");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchSettings();

    return () => {
      cancelled = true;
    };
  }, [apiEndpoint]);

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setDone(false);

      if (apiEndpoint) {
        const payload = apiFieldMap
          ? Object.fromEntries(
              Object.entries(apiFieldMap).map(([formField, apiField]) => [
                apiField,
                draft[formField] || "",
              ])
            )
          : draft;

        const response = await apiRequest(apiEndpoint, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        const data = response?.data?.branding || {};

        const mapped = apiFieldMap
          ? Object.fromEntries(
              Object.entries(apiFieldMap).map(([formField, apiField]) => [
                formField,
                data[apiField] ?? draft[formField] ?? "",
              ])
            )
          : data;

        setDraft(mapped);
        setSaved(mapped);
        onSaved?.(data);
      } else {
        setSaved(draft);
      }

      setDone(true);
    } catch (err) {
      setError(err.message || "Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="db-card pn-form" onSubmit={handleSave}>
      {fields.map((f) => (
        <Field
          key={f.name}
          field={f}
          value={draft[f.name]}
          onChange={(v) => {
            setDraft({ ...draft, [f.name]: v });
            setDone(false);
          }}
        />
      ))}

      <button className="pn-btn" disabled={loading}>
        {loading ? "Saving..." : "Save changes"}
      </button>

      {error && <span role="alert">{error}</span>}
      {done && <span role="status">Saved</span>}
    </form>
  );
}

