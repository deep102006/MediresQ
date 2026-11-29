import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon.jsx';
import ThemeToggle from '../components/ui/ThemeToggle.jsx';
import './PortalSelect.css';

export default function PortalAuthPlaceholder() {
  return (
    <div className="portal-select" data-section="hospital">
      <header className="portal-select__header">
        <div className="portal-select__brand">
          <div className="sidebar__logo" aria-hidden="true">
            <Icon name="plus" size={18} strokeWidth={2.8} />
          </div>
          <div>
            <div className="portal-select__brand-name">
              <span className="brand-medi">Medi</span>
              <span className="brand-res">Res</span>
              <span className="brand-q">Q</span>
            </div>
            <div className="portal-select__brand-tag">
              Connecting Emergencies. Coordinating Care.
            </div>
          </div>
        </div>

        <ThemeToggle showLabel />
      </header>

      <main className="portal-select__main">
        <div className="glass-surface ripple-card portal-auth-placeholder" style={{ maxWidth: 680 }}>
          <div className="portal-select__card-top">
            <div className="portal-select__card-icon" aria-hidden="true">
              <Icon name="hospital" size={26} />
            </div>
            <span className="portal-select__category">Hospital Administration</span>
          </div>

          <div>
            <h1 className="portal-select__card-title">Hospital Portal Authentication</h1>
            <p className="portal-select__card-desc">
              Sign in to your approved hospital account or register a new hospital to access the
              MediResQ Hospital Administration Dashboard.
            </p>
          </div>

          <div className="portal-select__divider" aria-hidden="true" />

          <div className="portal-select__grid" style={{ gap: 'var(--space-4)' }}>
            {/* Option A: Sign In */}
            <div
              className="glass-surface"
              style={{
                padding: 'var(--space-5)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-3)',
              }}
            >
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Already registered?</h2>
              <p className="portal-select__card-desc" style={{ flex: 1 }}>
                Access your hospital&apos;s MediResQ administration workspace using your registered
                credentials or the demo hospital account.
              </p>
              <Link to="/hospital/auth/sign-in" className="btn btn--primary">
                <span>Sign In</span>
                <Icon name="arrow" size={16} />
              </Link>
            </div>

            {/* Option B: Sign Up */}
            <div
              className="glass-surface"
              style={{
                padding: 'var(--space-5)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-3)',
              }}
            >
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>New to MediResQ?</h2>
              <p className="portal-select__card-desc" style={{ flex: 1 }}>
                Register your hospital and submit its institutional details to join the MediResQ
                network.
              </p>
              <Link to="/hospital/auth/sign-up" className="btn btn--secondary">
                <span>Register Hospital</span>
                <Icon name="arrow" size={16} />
              </Link>
            </div>
          </div>

          <div className="portal-auth-placeholder__actions">
            <Link to="/hospital/auth/registration-status" className="btn btn--ghost">
              View registration status
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
