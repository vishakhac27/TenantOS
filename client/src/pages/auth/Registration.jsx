import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css"; // adjust to where Login.css is
import "./Registration.css";

const steps = [
  {
    title: "Your details",
    fields: [
      { name: "name", label: "Full Name", placeholder: "Your full name" },
      { name: "email", label: "Email Address", placeholder: "you@company.com", type: "email" },
    ],
  },
  {
    title: "Your company",
    fields: [{ name: "company", label: "Company Name", placeholder: "e.g. Acme Inc." }],
  },
  {
    title: "Password",
    fields: [
      { name: "password", label: "Password", placeholder: "At least 6 characters", type: "password", minLength: 6 },
      { name: "confirm", label: "Confirm Password", placeholder: "Re-enter your password", type: "password" },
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
    <div className="login-page">
      <section className="login-brand">
        <div className="brand-content">
          <div className="brand-logo">
            <span className="brand-logo-icon">T</span>
            <span>TenantOS</span>
          </div>

          <div className="brand-message">
            <span className="brand-tagline">ONE PLATFORM. EVERY TENANT.</span>
            <h1>
              Manage your workspace.
              <br />
              Simplify your business.
            </h1>
            <p>
              A smarter way to manage your organization,
              users and operations — all in one place.
            </p>
          </div>

          <div className="brand-footer">© 2026 TenantOS. All rights reserved.</div>
        </div>
      </section>

      <section className="login-form-section">
        <div className="login-card">
          <div className="login-heading">
            <span className="login-welcome">GET STARTED</span>
            <h2>Create your account</h2>
            <p>Step {step + 1} of {steps.length}: {steps[step].title}</p>
          </div>

          <ol className="register-steps">
            {steps.map((s, i) => (
              <li key={s.title} className={i <= step ? "done" : ""} aria-current={i === step ? "step" : undefined}>
                {s.title}
              </li>
            ))}
          </ol>

          <form onSubmit={handleSubmit}>
            {steps[step].fields.map(({ label, ...field }) => (
              <div className="login-field" key={field.name}>
                <label htmlFor={field.name}>{label}</label>
                <input
                  {...field}
                  id={field.name}
                  value={data[field.name]}
                  onChange={handleChange}
                  required
                />
              </div>
            ))}

            {error && <div className="login-error" role="alert">{error}</div>}

            <div className="register-nav">
              {step > 0 && (
                <button type="button" className="register-back" onClick={() => { setStep(step - 1); setError(""); }}>
                  Back
                </button>
              )}
              <button type="submit" className="login-submit">
                {last ? "Register" : "Next"} <span>→</span>
              </button>
            </div>
          </form>

          <div className="login-bottom">
            <span>Already have an account?</span>
            <Link to="/login">Sign In</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
