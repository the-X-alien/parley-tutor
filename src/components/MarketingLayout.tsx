import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Code, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo, LogoMark } from './Logo';

const REPO_URL = 'https://github.com/the-X-alien/parley-tutor';

const NAV_ITEMS = [
  { to: '/ai-tutor', label: 'AI tutor' },
  { to: '/voice-ai-tutor', label: 'Voice tutor' },
  { to: '/subjects', label: 'Subjects' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/research', label: 'Research' },
  { to: '/safety', label: 'Safety' },
  { to: '/about', label: 'About' },
];

const FOOTER_LINKS: { title: string; links: { to: string; label: string }[] }[] = [
  {
    title: 'Tutoring',
    links: [
      { to: '/ai-tutor', label: 'AI tutor' },
      { to: '/voice-ai-tutor', label: 'Voice tutor' },
      { to: '/math-tutor', label: 'Math tutor' },
      { to: '/sat-tutor', label: 'SAT tutor' },
      { to: '/act-tutor', label: 'ACT tutor' },
      { to: '/custom-tutor', label: 'Custom tutor' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { to: '/subjects', label: 'All 177 subjects' },
      { to: '/pricing', label: 'Pricing' },
      { to: '/research', label: 'How we teach' },
      { to: '/safety', label: 'Safety & privacy' },
      { to: '/sign-in', label: 'Sign in' },
    ],
  },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { activeProfile } = useApp();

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
    <header className="site-header">
      <div className="container header-inner">
        <Logo />
        <nav className="nav-desktop" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <Link to="/sign-in" className="header-signin">
            {activeProfile ? 'Profiles' : 'Sign in'}
          </Link>
          <Link to="/app" className="btn btn-primary btn-sm header-cta">
            {activeProfile ? 'Open tutor' : 'Start free'}
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <div id="mobile-menu" className="mobile-menu">
          <nav className="container mobile-nav" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mobile-nav-extra">
              <Link to="/math-tutor" className="mobile-nav-sub">Math tutor</Link>
              <Link to="/sat-tutor" className="mobile-nav-sub">SAT tutor</Link>
              <Link to="/act-tutor" className="mobile-nav-sub">ACT tutor</Link>
              <Link to="/custom-tutor" className="mobile-nav-sub">Custom tutor</Link>
            </div>
            <div className="mobile-nav-actions">
              <Link to="/sign-in" className="btn btn-secondary btn-block">
                {activeProfile ? 'Switch profile' : 'Sign in'}
              </Link>
              <Link to="/app" className="btn btn-primary btn-block">
                {activeProfile ? 'Open the tutor' : 'Start a free session'}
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
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo variant="light" />
          <p className="footer-tagline">
            A free voice tutor that asks the next question, draws beside you, and keeps the thinking yours.
          </p>
          <p className="footer-made">
            Built by Dhiaan Dave, a 9th grader at Milpitas High School in California.
          </p>
        </div>
        {FOOTER_LINKS.map((column) => (
          <div className="footer-col" key={column.title}>
            <h2 className="footer-heading">{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="footer-col">
          <h2 className="footer-heading">Company</h2>
          <ul>
            <li><Link to="/about">About Parley</Link></li>
            <li><Link to="/custom-tutor">Custom tutor</Link></li>
            <li>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                <Code size={15} aria-hidden="true" /> Source code
              </a>
            </li>
            <li>
              <a href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer">
                Report a problem
              </a>
            </li>
            <li><Link to="/app">Open the tutor</Link></li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <div className="footer-bottom-left">
          <LogoMark size={22} tone="light" />
          <span>© {new Date().getFullYear()} Parley. Free forever.</span>
        </div>
        <p className="footer-legal">
          Parley is an independent study tool. It is not affiliated with or endorsed by College Board, ACT, or the
          International Baccalaureate Organization. SAT, AP, PSAT, and ACT are trademarks of their owners.
        </p>
      </div>
    </footer>
  );
}

export function MarketingLayout() {
  return (
    <div className="site-frame">
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
