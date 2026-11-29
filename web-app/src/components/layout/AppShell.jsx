import { useEffect, useMemo, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import Icon from '../ui/Icon.jsx';
import { incomingRequests } from '../../data/hospitalMock.js';
import { signOutHospital } from '../../modules/hospital/auth/services/hospitalAuthService.js';

const SIDEBAR_STORAGE_KEY = 'mediresq-sidebar-collapsed';

function getInitialCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function AppShell({ section = 'hospital', title, nav, user, searchPlaceholder }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(getInitialCollapsed);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Ignore storage errors
    }
  }, [collapsed]);

  const notifications = useMemo(() => {
    return incomingRequests.map((r) => ({
      id: r.id,
      title: `${r.severity}: ${r.condition}`,
      meta: `${r.patient} · ETA ${r.eta} (${r.received})`,
    }));
  }, []);

  const handleLogout = async () => {
    await signOutHospital();
    navigate('/hospital/auth/sign-in', { replace: true });
  };

  return (
    <div
      className={`shell ${collapsed ? 'shell--sidebar-collapsed' : ''}`}
      data-section={section}
    >
      <div className="shell-ambient" aria-hidden="true">
        <div className="shell-ambient__rings" />
        <div className="shell-ambient__rings shell-ambient__rings--bottom" />
      </div>

      {collapsed && (
        <button
          type="button"
          className="sidebar__reopen-btn"
          onClick={() => setCollapsed(false)}
          aria-label="Open sidebar navigation"
          title="Open sidebar"
        >
          <Icon name="chevronRight" size={17} />
        </button>
      )}

      <Sidebar
        title={title}
        nav={nav}
        open={open}
        onNavigate={() => setOpen(false)}
        onCollapse={() => setCollapsed(true)}
        onLogout={handleLogout}
      />

      <div
        className={`overlay ${open ? 'is-open' : ''}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <div className="main">
        <Topbar
          user={user}
          onMenu={() => setOpen(true)}
          searchPlaceholder={searchPlaceholder}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={notifications}
        />
        <main className="content">
          <Outlet context={{ searchQuery, setSearchQuery }} />
        </main>
      </div>
    </div>
  );
}
