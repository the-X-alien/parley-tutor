import { Link } from 'react-router-dom';

export function LogoMark({ size = 34, tone = 'color' }: { size?: number; tone?: 'color' | 'light' }) {
  const bubble = tone === 'light' ? '#FFDE59' : '#2A4DF5';
  const bars = tone === 'light' ? '#101B3B' : '#FFDE59';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Parley logo"
      className="logo-mark"
    >
      <rect width="64" height="64" rx="17" fill={tone === 'light' ? '#FFDE59' : '#2A4DF5'} />
      <path
        d="M15 19.5A5.5 5.5 0 0 1 20.5 14h23A5.5 5.5 0 0 1 49 19.5v18A5.5 5.5 0 0 1 43.5 43H31l-9.5 8v-8h-1A5.5 5.5 0 0 1 15 37.5v-18Z"
        fill={bubble}
      />
      <rect x="22" y="25" width="4" height="9" rx="2" fill={bars} />
      <rect x="30" y="20.5" width="4" height="17" rx="2" fill={bars} />
      <rect x="38" y="23" width="4" height="12" rx="2" fill={bars} />
    </svg>
  );
}

export function Logo({
  to = '/',
  variant = 'dark',
  size = 34,
  showWordmark = true,
}: {
  to?: string;
  variant?: 'dark' | 'light';
  size?: number;
  showWordmark?: boolean;
}) {
  return (
    <Link to={to} className={`logo logo--${variant}`} aria-label="Parley home">
      <LogoMark size={size} tone={variant === 'light' ? 'light' : 'color'} />
      {showWordmark && <span className="logo-word">parley</span>}
    </Link>
  );
}
