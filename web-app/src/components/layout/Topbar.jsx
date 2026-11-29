import { useEffect, useRef, useState } from 'react';
import Icon from '../ui/Icon.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';

export default function Topbar({
  user,
  onMenu,
  searchPlaceholder,
  searchQuery = '',
  onSearchChange,
  notifications = [],
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const initials = user.name
    .split(' ')
    .filter((part) => !part.endsWith('.'))
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  useEffect(() => {
    function handleOutsideClick(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [notifOpen]);

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu"
          onClick={onMenu}
          aria-label="Open navigation"
        >
          <Icon name="menu" size={20} />
        </button>

        <label className="topbar__search">
          <Icon name="search" size={16} />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder || 'Search'}
          />
          {searchQuery && (
            <button
              type="button"
              className="topbar__search-clear"
              onClick={() => onSearchChange?.('')}
              aria-label="Clear search"
            >
              <Icon name="close" size={12} />
            </button>
          )}
        </label>
      </div>

      <div className="topbar__right">
        <ThemeToggle />

        <div className="topbar__notif-wrap" ref={notifRef}>
          <button
            type="button"
            className="topbar__notif-btn"
            aria-label={`Notifications (${notifications.length} active)`}
            aria-expanded={notifOpen}
            onClick={() => setNotifOpen((prev) => !prev)}
          >
            <Icon name="bell" size={18} />
            {notifications.length > 0 && <span className="topbar__notif-dot" aria-hidden="true" />}
          </button>

          {notifOpen && (
            <div className="notif-popover" role="region" aria-label="Recent notifications">
              <div className="notif-popover__header">
                <span>Notifications</span>
                <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                  {notifications.length} items
                </span>
              </div>
              <ul className="notif-popover__list">
                {notifications.length === 0 ? (
                  <li className="notif-popover__item">
                    <span className="notif-popover__meta">No active notifications.</span>
                  </li>
                ) : (
                  notifications.map((item) => (
                    <li className="notif-popover__item" key={item.id}>
                      <span className="notif-popover__title">{item.title}</span>
                      <span className="notif-popover__meta">{item.meta}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="topbar__profile-pill" title={`${user.name} — ${user.role}`}>
          <div className="avatar avatar--warm" aria-hidden="true">{initials}</div>
          <div className="topbar__user-text">
            <div className="topbar__user-name">{user.name}</div>
            <div className="topbar__user-role">{user.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
