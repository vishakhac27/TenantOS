import { useEffect, useState } from "react";
import "../../pages/dashboard/Dashboard.css";
import "./Panel.css";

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

export function SettingsForm({ storageKey, fields }) {
  const [saved, setSaved] = useStored(storageKey, {});
  const [draft, setDraft] = useState(saved);
  const [done, setDone] = useState(false);

  return (
    <form className="db-card pn-form" onSubmit={(e) => { e.preventDefault(); setSaved(draft); setDone(true); }}>
      {fields.map((f) => (
        <Field key={f.name} field={f} value={draft[f.name]} onChange={(v) => { setDraft({ ...draft, [f.name]: v }); setDone(false); }} />
      ))}
      <button className="pn-btn">Save changes</button>
      {done && <span role="status">Saved</span>}
    </form>
  );
}
