import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Clock,
  FileText,
  ListChecks,
  MessageSquare,
  PenLine,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useApp } from '../../context/AppContext';
import { deleteSession, listSessions } from '../../lib/storage';
import type { TutorSession } from '../../lib/types';
import { formatDate, formatDuration, pluralize, truncate } from '../../lib/utils';

type HistoryFilter = 'all' | 'recaps' | 'active';

function previewFor(session: TutorSession): string {
  if (session.summary?.summary) return truncate(session.summary.summary, 200);
  if (session.status === 'active') {
    const lastTutor = [...session.turns].reverse().find((turn) => turn.role === 'tutor');
    if (lastTutor) return `In progress — last from Parley: “${truncate(lastTutor.text, 140)}”`;
    const lastUser = [...session.turns].reverse().find((turn) => turn.role === 'user');
    if (lastUser) return `In progress — you asked: “${truncate(lastUser.text, 140)}”`;
    return 'In progress — no messages yet. Open it to pick up where you left off.';
  }
  return 'No recap text was saved for this session.';
}

export default function HistoryPage() {
  usePageMeta('Session history — Parley', 'Reopen your Parley recaps, whiteboards, uploads, and practice results. Everything is saved in this browser.');

  const { activeProfile } = useApp();
  const profileId = activeProfile?.id ?? '';
  const [sessions, setSessions] = useState<TutorSession[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!profileId || !activeProfile || activeProfile.role !== 'student') return;
    let cancelled = false;
    setError(null);
    listSessions(profileId)
      .then((list) => {
        if (!cancelled) setSessions(list);
      })
      .catch(() => {
        if (!cancelled) {
          setSessions([]);
          setError('Could not read sessions from this browser’s storage. Private mode or blocked site data can cause this.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [profileId, activeProfile]);

  async function handleDelete(id: string) {
    if (deletingId) return;
    setDeletingId(id);
    setError(null);
    try {
      await deleteSession(id);
      setSessions((prev) => (prev ?? []).filter((session) => session.id !== id));
      setConfirmId(null);
    } catch {
      setError('That session could not be deleted from this browser. Try reloading the page first.');
    } finally {
      setDeletingId(null);
    }
  }

  if (!activeProfile) return <Navigate to="/sign-in" replace />;
  if (activeProfile.role === 'guardian') return <Navigate to="/app/progress" replace />;

  const all = sessions ?? [];
  const search = query.trim().toLowerCase();
  const filtered = all.filter((session) => {
    if (filter === 'recaps' && session.status !== 'ended') return false;
    if (filter === 'active' && session.status !== 'active') return false;
    if (!search) return true;
    const haystack = [
      session.title,
      session.subject,
      session.grade,
      session.goal,
      session.summary?.summary ?? '',
      ...(session.summary?.covered ?? []),
      ...(session.summary?.nextSteps ?? []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(search);
  });

  const counts = {
    all: all.length,
    recaps: all.filter((session) => session.status === 'ended').length,
    active: all.filter((session) => session.status === 'active').length,
  };

  return (
    <div className="app-page history-page">
      <div className="container">
        <header className="page-head-row">
          <div>
            <span className="kicker">History</span>
            <h1 className="h1">Every session, kept in this browser.</h1>
            <p className="page-sub">
              Reopen a recap, whiteboard, upload, or practice set. Nothing here is sent to a Parley server.
            </p>
          </div>
          <Link to="/app" className="btn btn-primary">
            Start a session <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </header>

        {error && (
          <div className="inline-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        {sessions === null ? (
          <div className="history-loading" role="status">
            <span className="spinner" aria-hidden="true" />
            <span>Loading your sessions…</span>
          </div>
        ) : all.length === 0 ? (
          <div className="empty-state history-empty">
            <span className="icon-tile accent-blue"><BookOpen size={26} aria-hidden="true" /></span>
            <h2 className="h2">No sessions yet.</h2>
            <p>
              When you finish a session, its recap, whiteboard snapshot, uploads, and practice results will wait for you
              here — on this device only.
            </p>
            <div className="inline-actions">
              <Link to="/app" className="btn btn-primary">Start your first session</Link>
              <Link to="/subjects" className="btn btn-secondary">Browse 177 subjects</Link>
            </div>
          </div>
        ) : (
          <>
            <div className="history-toolbar">
              <div className="history-search">
                <Search size={18} aria-hidden="true" />
                <label htmlFor="history-search" className="sr-only">Search your sessions</label>
                <input
                  id="history-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by subject, goal, or recap…"
                  autoComplete="off"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} aria-label="Clear history search">
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
              <div className="filter-pills" role="group" aria-label="Filter sessions">
                {([
                  { id: 'all', label: 'All', count: counts.all },
                  { id: 'recaps', label: 'Recaps', count: counts.recaps },
                  { id: 'active', label: 'In progress', count: counts.active },
                ] as { id: HistoryFilter; label: string; count: number }[]).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`filter-pill ${filter === item.id ? 'is-active' : ''}`}
                    aria-pressed={filter === item.id}
                    onClick={() => setFilter(item.id)}
                  >
                    {item.label} <span>{item.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="empty-state history-empty">
                <span className="icon-tile accent-yellow"><Search size={24} aria-hidden="true" /></span>
                <h2 className="h2">No sessions match that search.</h2>
                <p>Try a shorter word, or clear the search and filter to see every session.</p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setQuery('');
                    setFilter('all');
                  }}
                >
                  Clear search and filter
                </button>
              </div>
            ) : (
              <ul className="history-list">
                {filtered.map((session) => {
                  const ended = session.status === 'ended';
                  const to = ended
                    ? `/app/session/${encodeURIComponent(session.id)}`
                    : `/app/tutor?session=${encodeURIComponent(session.id)}`;
                  const turnCount = session.turns.filter((turn) => turn.role !== 'safety').length;
                  const practiceSolved = session.practiceSets
                    .flatMap((set) => set.problems)
                    .filter((problem) => problem.attempts.some((attempt) => attempt.correct)).length;
                  return (
                    <li key={session.id}>
                      <article className="history-card">
                        <div className="history-card-main">
                          <div className="history-card-top">
                            <span className="chip chip--blue">{session.subject}</span>
                            <span className="chip chip--plain">{session.grade}</span>
                            <span className={`status-pill ${ended ? '' : 'status-pill--active'}`.trim()}>
                              {ended ? 'Recap ready' : 'In progress'}
                            </span>
                            <span className="history-date"><Clock size={13} aria-hidden="true" /> {formatDate(session.updatedAt)}</span>
                          </div>
                          <Link to={to} className="history-title-link">
                            <h2 className="h3">{session.title}</h2>
                          </Link>
                          <p className="history-preview">{previewFor(session)}</p>
                          <div className="history-meta">
                            <span><MessageSquare size={14} aria-hidden="true" /> {pluralize(turnCount, 'message')}</span>
                            <span><PenLine size={14} aria-hidden="true" /> {pluralize(session.board.length, 'board mark')}</span>
                            <span><FileText size={14} aria-hidden="true" /> {pluralize(session.uploadIds.length, 'upload')}</span>
                            <span><ListChecks size={14} aria-hidden="true" /> {session.practiceSets.length > 0 ? `${practiceSolved} practice solved` : 'No practice yet'}</span>
                            {session.activeSeconds > 0 && <span><Clock size={14} aria-hidden="true" /> {formatDuration(session.activeSeconds)}</span>}
                          </div>
                          {session.safetyFlags.length > 0 && (
                            <p className="history-safety-note">A safety check-in was recorded in this session.</p>
                          )}
                        </div>
                        <div className="history-card-actions">
                          <Link to={to} className="btn btn-primary btn-sm">
                            {ended ? 'Open recap' : 'Continue session'} <ArrowRight size={15} aria-hidden="true" />
                          </Link>
                          {confirmId === session.id ? (
                            <div className="delete-confirm" role="group" aria-label="Confirm deleting session">
                              <span>Delete this session and its uploads? This cannot be undone.</span>
                              <div className="inline-actions">
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  disabled={deletingId === session.id}
                                  onClick={() => void handleDelete(session.id)}
                                >
                                  <Trash2 size={14} aria-hidden="true" /> {deletingId === session.id ? 'Deleting…' : 'Delete'}
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  disabled={deletingId === session.id}
                                  onClick={() => setConfirmId(null)}
                                >
                                  Keep
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm history-delete"
                              onClick={() => setConfirmId(session.id)}
                            >
                              <Trash2 size={15} aria-hidden="true" /> Delete
                            </button>
                          )}
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
