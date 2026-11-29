import { NavLink } from 'react-router-dom';
import Icon from '../ui/Icon.jsx';
import './Sidebar.css';

function LogOutIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export default function Sidebar({ title, nav, open, onNavigate, onCollapse, onLogout }) {
  return (
    <aside className={`sidebar sidebar--polished ${open ? 'is-open' : ''}`} aria-label={`${title} navigation`}>
      <div className="sidebar__brand">
        <div className="sidebar__brand-card">
          <div className="sidebar__logo" aria-hidden="true">
            <Icon name="plus" size={18} strokeWidth={2.8} />
          </div>
          <div className="sidebar__brand-text">
            <div className="sidebar__name">
              <span className="brand-medi">Medi</span>
              <span className="brand-res">Res</span>
              <span className="brand-q">Q</span>
            </div>
            <span className="sidebar__section-label">{title}</span>
          </div>

          {onCollapse && (
            <button
              type="button"
              className="sidebar__collapse-btn"
              onClick={onCollapse}
              aria-label="Hide sidebar for full-screen view"
              title="Hide sidebar"
            >
              <Icon name="chevronLeft" size={16} />
            </button>
          )}
        </div>
      </div>

      <nav className="sidebar__nav">
        {nav.map((group) => (
          <div className="sidebar__group" key={group.title}>
            <div className="sidebar__group-title">{group.title}</div>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `sidebar__link ${isActive ? 'active' : ''}`}
                onClick={onNavigate}
                title={item.label}
              >
                <span className="sidebar__icon-tile" aria-hidden="true">
                  <Icon name={item.icon} size={16} />
                </span>
                <span className="sidebar__label">{item.label}</span>
                {item.badge ? <span className="sidebar__badge">{item.badge}</span> : null}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {onLogout && (
        <div className="sidebar__footer">
          <button
            type="button"
            className="sidebar__logout"
            title="Log out"
            onClick={() => {
              onNavigate?.();
              onLogout();
            }}
          >
            <span className="sidebar__icon-tile sidebar__icon-tile--logout" aria-hidden="true">
              <LogOutIcon />
            </span>
            <span className="sidebar__logout-label">Log out</span>
          </button>
        </div>
      )}
    </aside>
  );
}
