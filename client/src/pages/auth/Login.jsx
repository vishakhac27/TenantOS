import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

// Demo only: replace with a real backend before using real accounts
const admin = { name: "Admin", email: "admin@tenantos.com", password: "admin123", role: "admin" };

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const email = data.get("email").trim().toLowerCase();
    const users = JSON.parse(localStorage.getItem("tenantos_users") || "[]");
    const found = [admin, ...users].find(
      (u) => u.email === email && u.password === data.get("password") && u.role === role
    );
    if (!found) return setError("Wrong email, password or account type.");
    localStorage.setItem("tenantos_session", JSON.stringify({ name: found.name, email, role }));
    navigate("/dashboard");
  };

  return (
    <div className="au">
      <form onSubmit={handleSubmit}>
        <h1>Welcome <em>back!!</em></h1>
        <div className="au-tabs">
          {["user", "admin"].map((r) => (
            <button type="button" key={r} className={role === r ? "on" : ""} onClick={() => { setRole(r); setError(""); }}>
              {r === "admin" ? "Admin" : "User"}
            </button>
          ))}
        </div>
        <input name="email" type="email" placeholder="Email" aria-label="Email" required />
        <input name="password" type="password" placeholder="Password" aria-label="Password" required />
        {error && <p className="au-error" role="alert">{error}</p>}
        <button className="au-btn">Login</button>
        <p>New here? <Link to="/register">Create an account</Link></p>
      </form>
    </div>
  );
}