import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

const steps = [
  {
    title: "Your details",
    fields: [
      { name: "name", placeholder: "Full name" },
      { name: "email", placeholder: "Email", type: "email" },
    ],
  },
  { title: "Your company", fields: [{ name: "company", placeholder: "Company name" }] },
  {
    title: "Password",
    fields: [
      { name: "password", placeholder: "Password (min 6)", type: "password", minLength: 6 },
      { name: "confirm", placeholder: "Confirm password", type: "password" },
    ],
  },
];

const getUsers = () => JSON.parse(localStorage.getItem("tenantos_users") || "[]");
const isTaken = (email) => email === "admin@tenantos.com" || getUsers().some((u) => u.email === email);

export default function Registration() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ name: "", email: "", company: "", password: "", confirm: "" });
  const [error, setError] = useState("");

  const last = step === steps.length - 1;

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const email = data.email.trim().toLowerCase();

    if (step === 0 && !data.name.trim()) return setError("Please enter your name.");
    if (step === 0 && isTaken(email)) return setError("This email is already registered.");
    if (step === 1 && !data.company.trim()) return setError("Please enter your company name.");
    if (!last) return setStep(step + 1);

    if (data.password !== data.confirm) return setError("Passwords do not match.");
    const user = {
      name: data.name.trim(),
      email,
      company: data.company.trim(),
      password: data.password,
      role: "user",
    };
    localStorage.setItem("tenantos_users", JSON.stringify([...getUsers(), user]));
    navigate("/login");
  };

  return (
    <div className="au">
      <form onSubmit={handleSubmit}>
        <h1>Create <em>account</em></h1>

        <ol className="au-steps">
          {steps.map((s, i) => (
            <li key={s.title} className={i <= step ? "done" : ""} aria-current={i === step ? "step" : undefined}>
              <b>{i + 1}</b>
              {s.title}
            </li>
          ))}
        </ol>

        {steps[step].fields.map((field) => (
          <input
            key={field.name}
            {...field}
            aria-label={field.placeholder}
            value={data[field.name]}
            onChange={handleChange}
            required
          />
        ))}

        {error && <p className="au-error" role="alert">{error}</p>}

        <div className="au-nav">
          {step > 0 && (
            <button type="button" className="au-back" onClick={() => { setStep(step - 1); setError(""); }}>
              Back
            </button>
          )}
          <button type="submit" className="au-btn">{last ? "Register" : "Next"}</button>
        </div>

        <p>Have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}