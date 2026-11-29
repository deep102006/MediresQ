import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../../../components/ui/Icon.jsx';
import ThemeToggle from '../../../../components/ui/ThemeToggle.jsx';
import {
  signInHospital,
  requestPasswordRecovery,
} from '../services/hospitalAuthService.js';
import { DEMO_HOSPITAL_ACCOUNT } from '../services/demoHospitalAuth.js';
import './HospitalSignIn.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EyeIcon({ visible }) {
  return visible ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22" />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function HospitalSignIn() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [authFeedback, setAuthFeedback] = useState(null);

  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryFeedback, setRecoveryFeedback] = useState(null);
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  const validate = () => {
    const next = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      next.email = 'Official hospital email address is required.';
    } else if (!EMAIL_RE.test(trimmedEmail)) {
      next.email = 'Please enter a valid email address.';
    }

    if (!password) {
      next.password = 'Password is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthFeedback(null);

    if (!validate()) return;

    setSubmitting(true);
    const result = await signInHospital({
      email: email.trim(),
      password,
      rememberMe,
    });
    setSubmitting(false);

    if (result.ok) {
      navigate('/hospital', {
        replace: true,
        state: { demoSession: result.isDemo ? result.session : null },
      });
      return;
    }

    setAuthFeedback({
      tone: 'error',
      message: result.message,
    });
  };

  const handleFillDemoAccount = () => {
    setEmail(DEMO_HOSPITAL_ACCOUNT.email);
    setPassword(DEMO_HOSPITAL_ACCOUNT.demoPasswordHint);
    setErrors({});
    setAuthFeedback({
      tone: 'info',
      message: `Demo credentials populated for ${DEMO_HOSPITAL_ACCOUNT.hospitalName}. Review and click "Sign In" to enter the dashboard.`,
    });
  };

  const handleRecoverySubmit = async (e) => {
    e.preventDefault();
    setRecoveryFeedback(null);
    const trimmed = recoveryEmail.trim();
    if (!trimmed || !EMAIL_RE.test(trimmed)) {
      setRecoveryFeedback({ tone: 'error', message: 'Please enter a valid registered email address.' });
      return;
    }

    setRecoveryLoading(true);
    const res = await requestPasswordRecovery({ email: trimmed });
    setRecoveryLoading(false);

    setRecoveryFeedback({
      tone: res.ok ? 'info' : 'error',
      message: res.message,
    });
  };

  return (
    <div className="hauth-signin" data-section="hospital">
      <header className="hauth-header">
        <Link to="/" className="hauth-brand" aria-label="MediResQ Home">
          <div className="sidebar__logo" aria-hidden="true">
            <Icon name="plus" size={18} strokeWidth={2.8} />
          </div>
          <div>
            <div className="hauth-brand__name">
              <span className="brand-medi">Medi</span>
              <span className="brand-res">Res</span>
              <span className="brand-q">Q</span>
            </div>
            <div className="hauth-brand__tag">Connecting Emergencies. Coordinating Care.</div>
          </div>
        </Link>

        <ThemeToggle showLabel />
      </header>

      <main className="hauth-main">
        <div className="glass-surface ripple-card hauth-card">
          <div className="hauth-card__top">
            <div className="hauth-card__icon" aria-hidden="true">
              <Icon name="hospital" size={24} />
            </div>
            <span className="hauth-badge">Hospital Portal</span>
          </div>

          <div>
            <h1 className="hauth-title">Hospital Sign In</h1>
            <p className="hauth-subtitle">
              Sign in with your official registered hospital administrator credentials.
            </p>
          </div>

          {/* Clearly Labeled Demonstration Login Box */}
          <div className="hauth-demo-box">
            <div className="hauth-demo-box__head">
              <span className="hauth-demo-tag">DEMO ACCOUNT · Frontend Testing Only</span>
              <span className="hauth-demo-status">{DEMO_HOSPITAL_ACCOUNT.accountStatus}</span>
            </div>
            <div className="hauth-demo-box__info">
              <strong>{DEMO_HOSPITAL_ACCOUNT.hospitalName}</strong>
              <span className="mono">
                {DEMO_HOSPITAL_ACCOUNT.email} · {DEMO_HOSPITAL_ACCOUNT.role}
              </span>
            </div>
            <button
              type="button"
              className="btn btn--secondary hauth-demo-btn"
              onClick={handleFillDemoAccount}
            >
              <Icon name="user" size={15} />
              <span>Try Demo Account</span>
            </button>
          </div>

          {authFeedback && (
            <div
              className={`hauth-alert hauth-alert--${authFeedback.tone}`}
              role="alert"
            >
              {authFeedback.message}
            </div>
          )}

          <form className="hauth-form" onSubmit={handleSubmit} noValidate>
            <div className="hauth-field">
              <label htmlFor="hospital-signin-email" className="hauth-label">
                Official Registered Email <span className="hauth-req">*</span>
              </label>
              <input
                id="hospital-signin-email"
                type="email"
                autoComplete="email"
                className={`hauth-input ${errors.email ? 'hauth-input--error' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="admin@hospital.org"
              />
              {errors.email && (
                <span className="hauth-field-error" role="alert">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="hauth-field">
              <label htmlFor="hospital-signin-password" className="hauth-label">
                Password <span className="hauth-req">*</span>
              </label>
              <div className="hauth-input-wrap">
                <input
                  id="hospital-signin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`hauth-input hauth-input--pw ${
                    errors.password ? 'hauth-input--error' : ''
                  }`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="hauth-pw-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>
              {errors.password && (
                <span className="hauth-field-error" role="alert">
                  {errors.password}
                </span>
              )}
            </div>

            <div className="hauth-row">
              <label className="hauth-checkbox">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="hauth-link-btn"
                onClick={() => {
                  setRecoveryOpen((prev) => !prev);
                  setRecoveryEmail(email);
                  setRecoveryFeedback(null);
                }}
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="btn btn--primary hauth-submit"
              disabled={submitting}
            >
              <span>{submitting ? 'Verifying credentials…' : 'Sign In'}</span>
              {!submitting && <Icon name="arrow" size={16} />}
            </button>
          </form>

          {recoveryOpen && (
            <form className="hauth-recovery" onSubmit={handleRecoverySubmit} noValidate>
              <div className="hauth-label">Password Recovery</div>
              <input
                type="email"
                className="hauth-input"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                placeholder="Enter your official registered email"
                aria-label="Recovery email address"
              />
              {recoveryFeedback && (
                <div className={`hauth-alert hauth-alert--${recoveryFeedback.tone}`}>
                  {recoveryFeedback.message}
                </div>
              )}
              <div className="hauth-row">
                <button
                  type="submit"
                  className="btn btn--secondary"
                  disabled={recoveryLoading}
                >
                  {recoveryLoading ? 'Sending…' : 'Request Recovery Link'}
                </button>
                <button
                  type="button"
                  className="hauth-link-btn"
                  onClick={() => setRecoveryOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="hauth-divider" aria-hidden="true" />

          <div className="hauth-footer-links">
            <div>
              Don&apos;t have a hospital account?{' '}
              <Link to="/hospital/auth/sign-up">Register here.</Link>
            </div>
            <Link to="/hospital/auth" className="hauth-back-link">
              <Icon name="chevronLeft" size={15} />
              <span>Back to Hospital Portal</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
