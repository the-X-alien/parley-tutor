import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { BarChart3, History, LayoutDashboard, Settings, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Logo } from '../../components/Logo';
import { firstName, initials } from '../../lib/utils';

export default function AppShell() {
  const { activeProfile } = useApp();
  const location = useLocation();

  if (!activeProfile) {
    return (
      <Navigate
        to="/sign-in"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  const isGuardian = activeProfile.role === 'guardian';
  const navItems = isGuardian
    ? [{ to: '/app/progress', label: 'Progress', icon: Users, end: true }]
    : [
        { to: '/app', label: 'Desk', icon: LayoutDashboard, end: true },
        { to: '/app/history', label: 'History', icon: History, end: false },
        { to: '/app/progress', label: 'Progress', icon: BarChart3, end: false },
        { to: '/app/settings', label: 'Settings', icon: Settings, end: false },
      ];

  return (
    <div className="app-shell">
      <a href="#app-content" className="skip-link">Skip to content</a>
      <header className="app-topbar">
        <div className="container app-topbar-inner">
          <Logo to={isGuardian ? '/app/progress' : '/app'} />
          <nav className="app-nav" aria-label="Main">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `app-nav-link ${isActive ? 'is-active' : ''}`}
                >
                  <Icon size={17} aria-hidden="true" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
          <NavLink
            to="/sign-in"
            className="profile-chip"
            title="Switch profile"
            aria-label={`Signed in as ${activeProfile.name}. Switch profile`}
          >
            <span className="avatar">{initials(activeProfile.name)}</span>
            <span className="profile-meta">
              <strong>{firstName(activeProfile.name)}</strong>
              <span>{isGuardian ? 'Guardian view' : activeProfile.grade || 'Student'}</span>
            </span>
          </NavLink>
        </div>
      </header>

      <main id="app-content" className="app-main" tabIndex={-1}>
        <Outlet />
      </main>

      <nav className="app-mobile-nav" aria-label="Main mobile">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `app-mobile-link ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
        {isGuardian && (
          <NavLink to="/sign-in" className="app-mobile-link">
            <Settings size={20} aria-hidden="true" />
            <span>Switch</span>
          </NavLink>
        )}
      </nav>
    </div>
  );
}
