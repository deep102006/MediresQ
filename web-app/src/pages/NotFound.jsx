import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon.jsx';
import ThemeToggle from '../components/ui/ThemeToggle.jsx';

export default function NotFound() {
  return (
    <div className="portal">
      <header className="portal__topbar">
        <div className="portal__brand">
          <div className="sidebar__logo" aria-hidden="true">
            <Icon name="plus" size={18} strokeWidth={2.8} />
          </div>
          <div>
            <div className="portal__brand-name">MediResQ</div>
            <div className="portal__brand-tag">Connecting Emergencies. Coordinating Care.</div>
          </div>
        </div>
        <ThemeToggle showLabel />
      </header>

      <main className="portal__main" style={{ alignItems: 'center' }}>
        <div
          className="glass-surface ripple-card"
          style={{ maxWidth: 460, width: '100%', padding: '44px 32px', textAlign: 'center' }}
        >
          <div
            className="stat__icon tone-accent"
            style={{ width: 54, height: 54, margin: '0 auto 16px' }}
          >
            <Icon name="map" size={24} />
          </div>
          <h1 style={{ fontSize: '3rem', marginBottom: 8 }}>404</h1>
          <p className="muted" style={{ marginBottom: 24 }}>
            The Hospital Portal route you requested doesn&apos;t exist.
          </p>
          <Link to="/hospital/auth" className="btn btn--primary">
            <Icon name="arrow" size={16} />
            <span>Go to Hospital Authentication</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
