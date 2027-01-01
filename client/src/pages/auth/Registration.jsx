
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../services/api";
import "./Login.css";
import "./Registration.css";

const REGISTER_URL = "/tenants";

const STEPS = ["Your details", "Your company", "Password"];

export default function Registration() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    companyName: "",
    subdomain: "",
    password: "",
    confirm: "",
  });

  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]:
        name === "subdomain"
          ? value.toLowerCase().replace(/[^a-z0-9-]/g, "")
          : value,
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (step === 0) {
      if (!form.name.trim()) {
        return setError("Please enter your name.");
      }

      if (!form.email.trim()) {
        return setError("Please enter your email.");
      }

      return setStep(1);
    }

    if (step === 1) {
      if (!form.companyName.trim()) {
        return setError("Please enter your company name.");
      }

      if (
        !/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(form.subdomain)
      ) {
        return setError(
          "Subdomain must be 3-30 characters using lowercase letters, numbers or hyphens."
        );
      }

      return setStep(2);
    }

    if (form.password.length < 8) {
      return setError("Password must contain at least 8 characters.");
    }

    if (form.password.length > 72) {
      return setError("Password cannot exceed 72 characters.");
    }

    if (form.password !== form.confirm) {
      return setError("Passwords do not match.");
    }

    setLoading(true);

    try {
      await apiRequest(REGISTER_URL, {
        method: "POST",
        body: JSON.stringify({
          name: form.companyName.trim(),
          subdomain: form.subdomain.trim().toLowerCase(),

          profile: {
            contactEmail: form.email.trim().toLowerCase(),
          },

          admin: {
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            password: form.password,
          },
        }),
      });

      navigate("/login");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, props) => (
    <div className="login-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        value={form[name]}
        onChange={handleChange}
        required
        {...props}
      />
    </div>
  );

  return (
    <div className="login-page">
      <section className="login-brand">
        <div className="brand-content">
          <div className="brand-logo">
            <span className="brand-logo-icon">T</span>
            <span>TenantOS</span>
          </div>

          <div className="brand-message">
            <span className="brand-tagline">
              ONE PLATFORM. EVERY TENANT.
            </span>

            <h1>
              Manage your workspace.
              <br />
              Simplify your business.
            </h1>
          </div>

          <div className="brand-footer">
            © 2026 TenantOS. All rights reserved.
          </div>
        </div>
      </section>

      <section className="login-form-section">
        <div className="login-card">
          <div className="login-heading">
            <span className="login-welcome">GET STARTED</span>
            <h2>Create your account</h2>
            <p>
              Step {step + 1} of {STEPS.length}: {STEPS[step]}
            </p>
          </div>

          <ol className="register-steps">
            {STEPS.map((title, i) => (
              <li key={title} className={i <= step ? "done" : ""}>
                {title}
              </li>
            ))}
          </ol>

          <form onSubmit={handleSubmit}>
            {step === 0 && (
              <>
                {field("name", "Full Name", {
                  placeholder: "Your full name",
                })}

                {field("email", "Email Address", {
                  type: "email",
                  placeholder: "you@company.com",
                })}
              </>
            )}

            {step === 1 && (
              <>
                {field("companyName", "Company Name", {
                  placeholder: "e.g. ABC Technologies",
                })}

                {field("subdomain", "Company Subdomain", {
                  placeholder: "e.g. abc",
                  minLength: 3,
                  maxLength: 30,
                })}
              </>
            )}

            {step === 2 && (
              <>
                {field("password", "Password", {
                  type: show ? "text" : "password",
                  minLength: 8,
                  maxLength: 72,
                  placeholder: "At least 8 characters",
                })}

                {field("confirm", "Confirm Password", {
                  type: show ? "text" : "password",
                  placeholder: "Re-enter your password",
                })}

                <label>
                  <input
                    type="checkbox"
                    checked={show}
                    onChange={() => setShow(!show)}
                  />{" "}
                  Show password
                </label>
              </>
            )}

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <div className="register-nav">
              {step > 0 && (
                <button
                  type="button"
                  className="register-back"
                  onClick={() => {
                    setStep(step - 1);
                    setError("");
                  }}
                >
                  Back
                </button>
              )}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading
                  ? "Creating account..."
                  : step < STEPS.length - 1
                    ? "Next"
                    : "Register"}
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
