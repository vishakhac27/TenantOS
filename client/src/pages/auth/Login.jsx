
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../services/api';
import { useBranding } from '../../contexts/brandingContext';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const { refreshBranding, updateBranding } = useBranding();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const companySubdomain = subdomain.trim().toLowerCase();

      // Super Admin login when subdomain is empty
      if (!companySubdomain) {
        const response = await apiRequest('/platform/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        });

        const { accessToken, user } = response.data;

        localStorage.removeItem('tenantos_access_token');
        localStorage.removeItem('tenantos_subdomain');
        localStorage.removeItem('tenantos_session');

        localStorage.setItem('tenantos_platform_access_token', accessToken);

        updateBranding({
          companyName: '',
          logoUrl: '',
          primaryColor: '#2563eb',
          secondaryColor: '#1e293b',
        });

        localStorage.setItem(
          'tenantos_session',
          JSON.stringify({
            ...user,
            role: 'superadmin',
            permissions: ['*'],
          })
        );

        navigate('/dashboard', { replace: true });
        return;
      }

      // Tenant Admin login
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        headers: {
          'x-tenant-subdomain': companySubdomain,
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
          subdomain: companySubdomain,
        }),
      });

      const { accessToken, user, role } = response.data;

      localStorage.removeItem('tenantos_platform_access_token');

      localStorage.setItem('tenantos_access_token', accessToken);
      localStorage.setItem('tenantos_subdomain', companySubdomain);

      const roleName = (role?.name || 'Member')
        .toLowerCase()
        .replace(/\s+/g, '');

      localStorage.setItem(
        'tenantos_session',
        JSON.stringify({
          ...user,
          role: roleName,
          permissions: role?.permissions || [],
        })
      );

      await refreshBranding();

      navigate('/dashboard', { replace: true });

    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* Left branding section */}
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

          <div className="brand-footer">
            © 2026 TenantOS. All rights reserved.
          </div>
        </div>
      </section>

      {/* Right login section */}
      <section className="login-form-section">
        <div className="login-card">

          <div className="login-heading">
            <span className="login-welcome">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>Enter your details to access your workspace.</p>
          </div>

          <form onSubmit={handleLogin}>

            <div className="login-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>

              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="subdomain">Company Subdomain</label>
              <input
                id="subdomain"
                type="text"
                value={subdomain}
                onChange={(e) => setSubdomain(e.target.value)}
                placeholder="e.g. acme"
              />
              <small>Leave empty for Super Admin login.</small>
            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <span>→</span>}
            </button>

          </form>

          <div className="login-bottom">
            <span>New to TenantOS?</span>
            <Link to="/register">Get Started</Link>
          </div>

        </div>
      </section>

    </div>
  );
}

export default Login;
