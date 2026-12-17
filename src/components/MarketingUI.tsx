import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Plus } from 'lucide-react';

export function SectionHead({
  kicker,
  title,
  lede,
  align = 'left',
  light = false,
}: {
  kicker?: string;
  title: ReactNode;
  lede?: ReactNode;
  align?: 'left' | 'center';
  light?: boolean;
}) {
  return (
    <div className={`section-head ${align === 'center' ? 'section-head--center' : ''} ${light ? 'section-head--light' : ''}`.trim()}>
      {kicker && <span className="kicker">{kicker}</span>}
      <h2 className="h2">{title}</h2>
      {lede && <p className="section-lede">{lede}</p>}
    </div>
  );
}

export function PageHero({
  badge,
  title,
  lede,
  actions,
  art,
  tone = 'paper',
}: {
  badge: string;
  title: ReactNode;
  lede: ReactNode;
  actions?: ReactNode;
  art?: ReactNode;
  tone?: 'paper' | 'white' | 'blue' | 'ink' | 'leaf' | 'sun' | 'sky' | 'lavender';
}) {
  return (
    <section className={`page-hero page-hero--${tone} ${art ? '' : 'page-hero--solo'}`}>
      <div className="container page-hero-grid">
        <div className="page-hero-copy">
          <span className="kicker">{badge}</span>
          <h1 className="page-title">{title}</h1>
          <p className="page-lede">{lede}</p>
          {actions && <div className="hero-actions">{actions}</div>}
        </div>
        {art && <div className="page-hero-art">{art}</div>}
      </div>
      <div className="page-hero-tear" aria-hidden="true" />
    </section>
  );
}

export function CtaBand({
  title,
  text,
  primaryTo = '/app',
  primaryLabel = 'Open Parley — it is free',
  secondaryTo,
  secondaryLabel,
}: {
  title: ReactNode;
  text: ReactNode;
  primaryTo?: string;
  primaryLabel?: string;
  secondaryTo?: string;
  secondaryLabel?: string;
}) {
  return (
    <section className="cta-band">
      <img className="cta-band-art" src="/images/footer-meadow.webp" alt="" aria-hidden="true" />
      <div className="container">
        <div className="cta-band-card">
          <span className="kicker">Start tonight</span>
          <h2 className="h2">{title}</h2>
          <p>{text}</p>
          <div className="cta-band-actions">
            <Link to={primaryTo} className="btn btn-yellow btn-lg">
              {primaryLabel} <ArrowRight size={18} aria-hidden="true" />
            </Link>
            {secondaryTo && secondaryLabel && (
              <Link to={secondaryTo} className="btn btn-on-ink btn-lg">
                {secondaryLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export interface FaqItem {
  q: string;
  a: ReactNode;
}

export function FaqList({ items, title, kicker = 'Questions, answered' }: { items: FaqItem[]; title?: string; kicker?: string }) {
  return (
    <section className="section faq-section">
      <div className="container faq-layout">
        <div className="faq-intro">
          <SectionHead kicker={kicker} title={title ?? 'FAQ'} lede="A few things you might wonder before getting started." />
        </div>
        <div className="faq-list">
          {items.map((item) => (
            <details className="faq-item" key={item.q}>
              <summary>
                <span>{item.q}</span>
                <Plus size={20} aria-hidden="true" className="faq-icon" />
              </summary>
              <div className="faq-answer">{typeof item.a === 'string' ? <p>{item.a}</p> : item.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CheckList({ items, tone = 'blue' }: { items: ReactNode[]; tone?: 'blue' | 'light' }) {
  return (
    <ul className={`check-list check-list--${tone}`}>
      {items.map((item, index) => (
        <li key={index}>
          <span className="check-bullet" aria-hidden="true">
            <Check size={14} strokeWidth={3} />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function FeatureGrid({
  features,
  columns = 3,
}: {
  features: { icon: ReactNode; title: string; text: ReactNode; accent?: 'blue' | 'yellow' | 'coral' | 'mint' }[];
  columns?: 2 | 3 | 4;
}) {
  return (
    <div className={`feature-grid feature-grid--${columns}`}>
      {features.map((feature) => (
        <article className={`feature-card accent-${feature.accent ?? 'blue'}`} key={feature.title}>
          <span className="icon-tile" aria-hidden="true">{feature.icon}</span>
          <h3 className="h3">{feature.title}</h3>
          <p>{feature.text}</p>
        </article>
      ))}
    </div>
  );
}

export function CompareTable({
  leftLabel,
  rightLabel,
  rows,
  caption,
}: {
  leftLabel: string;
  rightLabel: string;
  rows: { label: string; left: ReactNode; right: ReactNode }[];
  caption?: string;
}) {
  return (
    <div className="table-wrap">
      <table className="compare-table">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            <th scope="col"><span className="sr-only">What happens</span></th>
            <th scope="col">{leftLabel}</th>
            <th scope="col" className="compare-right">{rightLabel}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{row.left}</td>
              <td className="compare-right">{row.right}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SmallPrint({ children }: { children: ReactNode }) {
  return <p className="small-print">{children}</p>;
}
