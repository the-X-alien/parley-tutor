import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Logo } from './Logo';

const REPO_URL = 'https://github.com/the-X-alien/parley-tutor';

const NAV_ITEMS = [
  { to: '/ai-tutor', label: 'AI tutor' },
  { to: '/voice-ai-tutor', label: 'Voice AI tutor' },
  { to: '/subjects', label: 'Subjects' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/research', label: 'Research' },
];

const DRAWER_EXTRAS = [
  { to: '/math-tutor', label: 'Math tutor' },
  { to: '/sat-tutor', label: 'SAT tutor' },
  { to: '/act-tutor', label: 'ACT tutor' },
  { to: '/custom-tutor', label: 'Custom tutor' },
  { to: '/safety', label: 'Safety' },
  { to: '/about', label: 'About' },
];

const FOOTER_COLUMNS: { title: string; links: { to: string; label: string }[] }[] = [
  {
    title: 'Product',
    links: [
      { to: '/app', label: 'Open the tutor' },
      { to: '/sign-in', label: 'Sign in' },
      { to: '/pricing', label: 'Pricing' },
      { to: '/subjects', label: 'All subjects' },
    ],
  },
  {
    title: 'Tutoring',
    links: [
      { to: '/ai-tutor', label: 'AI tutor' },
      { to: '/voice-ai-tutor', label: 'Voice AI tutor' },
      { to: '/math-tutor', label: 'Math tutor' },
      { to: '/sat-tutor', label: 'SAT tutor' },
      { to: '/act-tutor', label: 'ACT tutor' },
      { to: '/custom-tutor', label: 'Custom tutor' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { to: '/research', label: 'How we teach' },
      { to: '/safety', label: 'Safety and privacy' },
      { to: '/subjects', label: '177 subjects' },
      { to: '/pricing', label: 'What is free' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About Parley' },
      { to: '/safety', label: 'Our safety rules' },
      { to: '/sign-in', label: 'Local profiles' },
    ],
  },
];

function useOverlayHeader(pathname: string): boolean {
  return pathname === '/';
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { activeProfile } = useApp();
  const overlay = useOverlayHeader(location.pathname);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className={`site-head${overlay ? ' site-head--overlay' : ''}`}>
      <div className="site-head-inner">
        <Logo variant={overlay ? 'light' : 'dark'} />
        <nav className="site-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="site-head-actions">
          <Link to="/sign-in" className="site-signin">
            {activeProfile ? 'Profiles' : 'Sign in'}
          </Link>
          <Link to="/app" className="site-cta">
            {activeProfile ? 'Open tutor' : 'Try Parley'}
          </Link>
          <button
            type="button"
            className="site-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>
      {menuOpen && (
        <div id="mobile-menu" className="site-drawer">
          <nav aria-label="Mobile navigation">
            {[...NAV_ITEMS, ...DRAWER_EXTRAS].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `site-drawer-link${isActive ? ' is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="site-drawer-actions">
              <Link to="/sign-in" className="btn btn-secondary btn-block">
                {activeProfile ? 'Switch profile' : 'Sign in'}
              </Link>
              <Link to="/app" className="btn btn-primary btn-block">
                {activeProfile ? 'Open the tutor' : 'Try Parley free'}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="site-foot-top">
        <div className="foot-brand">
          <Logo variant="dark" />
          <p className="foot-tagline">A free tutor for every subject, on your schedule.</p>
          <a className="foot-repo" href={REPO_URL} target="_blank" rel="noopener noreferrer">
            github.com/the-X-alien/parley-tutor
          </a>
          <p className="foot-made">Built by Dhiaan Dave, a 9th grader in Milpitas, California.</p>
        </div>
        <div className="foot-cols">
          {FOOTER_COLUMNS.map((column) => (
            <div className="foot-col" key={column.title}>
              <h2 className="foot-heading">{column.title}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="foot-col">
            <h2 className="foot-heading">Open source</h2>
            <ul>
              <li>
                <a href={REPO_URL} target="_blank" rel="noopener noreferrer">Source code</a>
              </li>
              <li>
                <a href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer">Report a problem</a>
              </li>
              <li>
                <a href="/llms.txt" target="_blank" rel="noopener noreferrer">llms.txt</a>
              </li>
              <li>
                <Link to="/about">License (MIT)</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="foot-meadow">
        <img src="/images/footer-meadow.webp" alt="" aria-hidden="true" />
        <span className="foot-giant" aria-hidden="true">Parley</span>
        <span className="foot-script">say it out loud.</span>
      </div>
      <div className="site-foot-bottom">
        <span>© {new Date().getFullYear()} Parley. Free forever. Open source under MIT.</span>
        <p className="footer-legal">
          Parley is an independent study tool. It is not affiliated with or endorsed by College Board, ACT, or the
          International Baccalaureate Organization. SAT, AP, PSAT, and ACT are trademarks of their owners.
        </p>
      </div>
    </footer>
  );
}

export function MarketingLayout() {
  const location = useLocation();
  const overlay = useOverlayHeader(location.pathname);
  return (
    <div className={`site-frame${overlay ? ' site-frame--overlay' : ''}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
