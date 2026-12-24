import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

export default function Registration() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (!d.name.trim()) return setError("Please enter your name.");
    if (d.password !== d.confirm) return setError("Passwords do not match.");
    const email = d.email.trim().toLowerCase();
    const users = JSON.parse(localStorage.getItem("tenantos_users") || "[]");
    if (email === "admin@tenantos.com" || users.some((u) => u.email === email))
      return setError("This email is already registered.");
    users.push({ name: d.name.trim(), email, password: d.password, role: "user" });
    localStorage.setItem("tenantos_users", JSON.stringify(users));
    navigate("/login");
  };

  return (
    <div className="au">
      <form onSubmit={handleSubmit}>
        <h1>Create <em>account</em></h1>
        <input name="name" placeholder="Full name" aria-label="Full name" required />
        <input name="email" type="email" placeholder="Email" aria-label="Email" required />
        <input name="password" type="password" placeholder="Password (min 6)" aria-label="Password" minLength="6" required />
        <input name="confirm" type="password" placeholder="Confirm password" aria-label="Confirm password" required />
        {error && <p className="au-error" role="alert">{error}</p>}
        <button className="au-btn">Register</button>
        <p>Have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}