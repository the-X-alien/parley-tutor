import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';

export default function NotFoundPage() {
  usePageMeta('Page not found — Parley', 'That page does not exist. Head back to Parley or browse the subject list.');
  return (
    <section className="not-found">
      <div className="container not-found-inner">
        <span className="not-found-code">404</span>
        <span className="icon-tile accent-blue"><Compass size={26} aria-hidden="true" /></span>
        <h1 className="page-title">This page wandered off the board.</h1>
        <p className="page-lede">
          The link may be old, or the page may have moved. Try the home page, or go straight to the subject list.
        </p>
        <div className="inline-actions not-found-actions">
          <Link to="/" className="btn btn-primary btn-lg">Back to home <ArrowRight size={18} aria-hidden="true" /></Link>
          <Link to="/subjects" className="btn btn-secondary btn-lg">Browse 177 subjects</Link>
        </div>
      </div>
    </section>
  );
}
