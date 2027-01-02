import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { loginUser } from './authStore.js';

export default function Login() {
  const navigate = useNavigate();
  const registered = useLocation().state?.registered;
  const [form, setForm] = useState({ workspace: '', email: '', password: '' });
  const [error, setError] = useState('');

  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (await loginUser(form)) navigate('/app');
    else setError('Invalid workspace, email or password.');
  };

  return (
    <div className="split">
      <aside className="split-art">
        <div className="aurora"><i className="a1" /><i className="a2" /><i className="a3" /></div>
        <Link to="/" className="pub-logo light">
          <span className="logo-mark"><i /><i /><i /></span>TenantOS
        </Link>
        <div className="sa-body">
          <h2>Welcome back to your workspace.</h2>
          <p>Sign in to your company’s own isolated HR workspace. Don’t have one yet? Create it in two minutes.</p>
          <Link to="/register" className="btn white lg">Create a workspace <ArrowRight size={18} /></Link>
        </div>
        <small className="sa-foot">Each company’s data is completely separate.</small>
      </aside>

      <main className="split-form">
        <form className="auth" onSubmit={submit}>
          <h1>Log in</h1>
          <p className="muted">Enter your workspace address and credentials.</p>
          {registered && !error && <p className="okc mt" role="status">Registration successful. Please log in.</p>}
          <label className="field mt">
            <span>Workspace</span>
            <div className="slug">
              <input required placeholder="acme" value={form.workspace} onChange={set('workspace')} />
              <span>.tenantos.io</span>
            </div>
          </label>
          <label className="field">
            <span>Work email</span>
            <input required type="email" placeholder="you@company.com" value={form.email} onChange={set('email')} />
          </label>
          <label className="field">
            <span>Password</span>
            <input required type="password" placeholder="••••••••" value={form.password} onChange={set('password')} />
          </label>
          <p className="right small"><Link to="/forgot-password">Forgot password?</Link></p>
          {error && <p className="callout mt" role="alert">{error}</p>}
          <button type="submit" className="btn primary lg block">Log in <ArrowRight size={18} /></button>
          <p className="muted center mt">New company? <Link to="/register">Create a workspace</Link></p>
        </form>
      </main>
    </div>
  );
}