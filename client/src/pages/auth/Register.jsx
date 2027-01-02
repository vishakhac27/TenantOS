import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { findDuplicate, registerUser } from './authStore.js';

const STEPS = ['Company', 'Admin account', 'Modules'];
const TITLES = ['Tell us about your company', 'Create your admin account', 'Choose your modules'];
const SIZES = ['1-10', '11-50', '51-200', '200+'];
const MODULES = ['Attendance', 'Leave', 'Payroll', 'Expenses', 'Recruitment', 'Performance', 'Helpdesk'];

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    company: '', workspace: '', size: '11-50', name: '', email: '', password: '', modules: MODULES,
  });

  const update = (changes) => {
    setForm((f) => ({ ...f, ...changes }));
    setError('');
  };

  const back = () => {
    setStep(step - 1);
    setError('');
  };

  const toggle = (module) =>
    update({
      modules: form.modules.includes(module)
        ? form.modules.filter((m) => m !== module)
        : [...form.modules, module],
    });

  const submit = async (e) => {
    e.preventDefault();

    if (step === 0) {
      if (!form.company.trim() || !form.workspace) return setError('Invalid company name or workspace.');
      const duplicate = findDuplicate({ company: form.company, workspace: form.workspace });
      if (duplicate) return setError(duplicate);
    }

    if (step === 1) {
      if (!form.name.trim()) return setError('Invalid name.');
      const duplicate = findDuplicate({ name: form.name, email: form.email });
      if (duplicate) return setError(duplicate);
    }

    if (step < 2) return setStep(step + 1);

    const failed = await registerUser(form);
    if (failed) return setError(failed);
    navigate('/login', { state: { registered: true } });
  };

  return (
    <div className="split">
      <aside className="split-art">
        <div className="aurora"><i className="a1" /><i className="a2" /><i className="a3" /></div>
        <Link to="/" className="pub-logo light">
          <span className="logo-mark"><i /><i /><i /></span>TenantOS
        </Link>
        <div className="sa-body">
          <h2>Your company. Its own workspace.</h2>
          <ol className="reg-steps">
            {STEPS.map((label, i) => (
              <li key={label} className={i === step ? 'on' : i < step ? 'done' : ''}>
                <b>{i + 1}</b>{label}
              </li>
            ))}
          </ol>
          <div className="reg-preview">
            <small>Your address</small>
            <strong>{form.workspace || 'your-company'}<span>.tenantos.io</span></strong>
          </div>
        </div>
        <small className="sa-foot">Your data is isolated from every other company.</small>
      </aside>

      <main className="split-form">
        <form className="auth" onSubmit={submit}>
          <small className="muted">Step {step + 1} of 3</small>
          <h1>{TITLES[step]}</h1>

          {step === 0 && (
            <>
              <label className="field mt">
                <span>Company name</span>
                <input
                  required
                  placeholder="Acme Corp"
                  value={form.company}
                  onChange={(e) => update({ company: e.target.value, workspace: slugify(e.target.value) })}
                />
              </label>
              <label className="field">
                <span>Workspace subdomain</span>
                <div className="slug">
                  <input
                    required
                    value={form.workspace}
                    onChange={(e) => update({ workspace: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                  />
                  <span>.tenantos.io</span>
                </div>
                <small>Your team signs in here. Must be unique.</small>
              </label>
              <div className="field">
                <span>Company size</span>
                <div className="chips">
                  {SIZES.map((size) => (
                    <button type="button" key={size} className={`chip ${form.size === size ? 'on' : ''}`} onClick={() => update({ size })}>
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <label className="field mt">
                <span>Your name</span>
                <input required placeholder="Full name" value={form.name} onChange={(e) => update({ name: e.target.value })} />
              </label>
              <label className="field">
                <span>Work email</span>
                <input required type="email" placeholder="you@company.com" value={form.email} onChange={(e) => update({ email: e.target.value })} />
              </label>
              <label className="field">
                <span>Password</span>
                <input required type="password" minLength={8} placeholder="At least 8 characters" value={form.password} onChange={(e) => update({ password: e.target.value })} />
              </label>
            </>
          )}

          {step === 2 && (
            <div className="mod-grid mt">
              {MODULES.map((module) => {
                const on = form.modules.includes(module);
                return (
                  <button type="button" key={module} className={`mod ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => toggle(module)}>
                    {module}<i>{on && <Check size={12} />}</i>
                  </button>
                );
              })}
            </div>
          )}

          {error && <p className="callout mt" role="alert">{error}</p>}

          <div className="row between mt">
            {step === 0 ? <span /> : (
              <button type="button" className="btn ghost" onClick={back}>
                <ArrowLeft size={16} /> Back
              </button>
            )}
            <button type="submit" className="btn primary lg">
              {step === 2 ? 'Register' : 'Continue'} <ArrowRight size={18} />
            </button>
          </div>
          <p className="muted center mt">Already registered? <Link to="/login">Log in</Link></p>
        </form>
      </main>
    </div>
  );
}