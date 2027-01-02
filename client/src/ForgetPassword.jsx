import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MailCheck } from 'lucide-react';

export default function ForgotPassword() {
  const [form, setForm] = useState({ workspace: '', email: '' });
  const [sent, setSent] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    // TODO: call the forgot-password API with `form` before showing the confirmation.
    setSent(true);
  };

  return (
    <div className="split">
      <aside className="split-art">
        <div className="aurora"><i className="a1" /><i className="a2" /><i className="a3" /></div>
        <Link to="/" className="pub-logo light">
          <span className="logo-mark"><i /><i /><i /></span>TenantOS
        </Link>
        <div className="sa-body">
          <h2>Locked out? Let’s get you back in.</h2>
          <p>We’ll help you reset your password and return to your company’s workspace.</p>
          <Link to="/login" className="btn white lg"><ArrowLeft size={18} /> Back to log in</Link>
        </div>
        <small className="sa-foot">Each company’s data is completely separate.</small>
      </aside>

      <main className="split-form">
        {sent ? (
          <div className="auth" role="status">
            <span className="stat-ico"><MailCheck size={22} /></span>
            <h1>Check your email</h1>
            <p className="muted">
              If an account exists for <b>{form.email}</b> in <b>{form.workspace}.tenantos.io</b>,
              you’ll receive a link to reset your password.
            </p>
            <button type="button" className="btn outline lg block" onClick={() => setSent(false)}>
              Use a different email
            </button>
            <p className="muted center mt">Remembered it? <Link to="/login">Log in</Link></p>
            <Link to="/" className="linkbtn center-b">← Back to home</Link>
          </div>
        ) : (
          <form className="auth" onSubmit={submit}>
            <h1>Forgot password?</h1>
            <p className="muted">Enter your workspace address and work email.</p>
            <label className="field">
              <span>Workspace</span>
              <div className="slug">
                <input required placeholder="acme" value={form.workspace} onChange={set('workspace')} autoFocus />
                <span>.tenantos.io</span>
              </div>
            </label>
            <label className="field">
              <span>Work email</span>
              <input required type="email" placeholder="you@company.com" value={form.email} onChange={set('email')} />
            </label>
            <button type="submit" className="btn primary lg block">
              Send reset link <ArrowRight size={18} />
            </button>
            <p className="muted center mt">Remembered it? <Link to="/login">Log in</Link></p>
            <Link to="/" className="linkbtn center-b">← Back to home</Link>
          </form>
        )}
      </main>
    </div>
  );
}