import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  FileText,
  History,
  KeyRound,
  ListChecks,
  Play,
  Settings,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useApp } from '../../context/AppContext';
import { SubjectCombobox } from '../../components/SubjectCombobox';
import { SetupScreen } from './SetupScreen';
import {
  GRADE_LEVELS,
  SUBJECT_COUNT,
  getSubjectByName,
  recommendedSubjectForGrade,
  type Subject,
} from '../../data/subjects';
import {
  activeProviderFor,
  hasAnyUsableKey,
  listSessions,
  putSession,
} from '../../lib/storage';
import type { TutorSession } from '../../lib/types';
import {
  firstName,
  formatDate,
  formatDuration,
  greetingForNow,
  pluralize,
  todayLabel,
  truncate,
  uid,
} from '../../lib/utils';

const QUICK_PICK_NAMES = ['Algebra 2', 'Geometry', 'AP Biology', 'SAT Math', 'Spanish 2'];

export default function Dashboard() {
  usePageMeta('Your desk — Parley', 'Start a free voice tutoring session in any of 177 subjects.');

  const { activeProfile, keys } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const profileId = activeProfile?.id ?? '';
  const profileGrade = activeProfile?.grade ?? '';
  const subjectParam = searchParams.get('subject') ?? '';
  const requestedSubject = getSubjectByName(subjectParam)?.name ?? '';
  const defaultSubject = requestedSubject || recommendedSubjectForGrade(profileGrade || 'Grade 9');

  const [subject, setSubject] = useState(defaultSubject);
  const [grade, setGrade] = useState<string>(profileGrade || 'Grade 9');
  const [goal, setGoal] = useState('');
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [sessions, setSessions] = useState<TutorSession[] | null>(null);
  const [sessionsError, setSessionsError] = useState<string | null>(null);

  useEffect(() => {
    if (requestedSubject) setSubject(requestedSubject);
  }, [requestedSubject]);

  useEffect(() => {
    if (profileGrade) setGrade(profileGrade);
  }, [profileGrade]);

  useEffect(() => {
    if (!profileId) return;
    let cancelled = false;
    setSessionsError(null);
    listSessions(profileId)
      .then((list) => {
        if (!cancelled) setSessions(list);
      })
      .catch(() => {
        if (!cancelled) {
          setSessions([]);
          setSessionsError(
            'Local session storage is not available in this browser mode. Sessions may not be saved.',
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [profileId]);

  if (!activeProfile) return <Navigate to="/sign-in" replace />;
  if (activeProfile.role === 'guardian') return <Navigate to="/app/progress" replace />;
  if (!keys || !hasAnyUsableKey(keys)) {
    return (
      <div className="app-page">
        <div className="container">
          <SetupScreen profileName={firstName(activeProfile.name)} />
        </div>
      </div>
    );
  }

  const quickPicks = QUICK_PICK_NAMES
    .map((name) => getSubjectByName(name))
    .filter((item): item is Subject => Boolean(item));

  const startSession = async (event: FormEvent) => {
    event.preventDefault();
    if (starting) return;
    setStartError(null);
    const chosen = getSubjectByName(subject.trim());
    if (!chosen) {
      setStartError('Choose a subject from the search list first.');
      return;
    }
    const gradeValue = GRADE_LEVELS.includes(grade as (typeof GRADE_LEVELS)[number]) ? grade : 'Grade 9';
    setStarting(true);
    const id = uid('session');
    const now = Date.now();
    const cleanGoal = goal.trim().replace(/\s+/g, ' ').slice(0, 240);
    const session: TutorSession = {
      id,
      profileId: activeProfile.id,
      subject: chosen.name,
      grade: gradeValue,
      goal: cleanGoal,
      title: cleanGoal ? truncate(`${chosen.name}: ${cleanGoal}`, 68) : `${chosen.name} study session`,
      createdAt: now,
      updatedAt: now,
      status: 'active',
      activeSeconds: 0,
      turns: [],
      board: [],
      uploadIds: [],
      practiceSets: [],
      safetyFlags: [],
    };
    try {
      await putSession(session);
      navigate(`/app/tutor?session=${encodeURIComponent(id)}`);
    } catch {
      setStartError(
        'Could not save this session in your browser. Turn off private mode or free some storage, then try again.',
      );
      setStarting(false);
    }
  };

  const allSessions = sessions ?? [];
  const recent = allSessions.slice(0, 4);
  const attempts = allSessions.flatMap((session) =>
    session.practiceSets.flatMap((set) => set.problems.flatMap((problem) => problem.attempts)),
  );
  const correctAttempts = attempts.filter((attempt) => attempt.correct).length;
  const accuracy = attempts.length ? Math.round((correctAttempts / attempts.length) * 100) : null;
  const totalSeconds = allSessions.reduce((sum, session) => sum + (session.activeSeconds || 0), 0);
  const activeProvider = activeProviderFor(keys);
  const geminiReady = Boolean(keys.gemini && keys.geminiModel);
  const groqReady = Boolean(keys.groq && keys.groqModel);

  return (
    <div className="app-page dash">
      <div className="container">
        <header className="dash-head">
          <div>
            <span className="kicker">{todayLabel()}</span>
            <h1 className="h1">{greetingForNow()}, {firstName(activeProfile.name)}.</h1>
            <p className="dash-sub">What do you want to work through today?</p>
          </div>
          <Link to="/app/progress" className="btn btn-secondary btn-sm dash-progress-link">
            <BarChart3 size={16} aria-hidden="true" /> Progress
          </Link>
        </header>

        {sessionsError && (
          <div className="inline-error" role="alert"><span>{sessionsError}</span></div>
        )}

        <div className="dash-grid">
          <section className="start-card" aria-labelledby="start-heading">
            <div className="start-card-head">
              <span className="kicker">Start a session</span>
              <h2 id="start-heading" className="h2">Bring one thing that&apos;s confusing.</h2>
              <p>
                Pick a subject, set your grade, and add a goal if you have one. You can upload pages once the session
                starts. Your tutor will ask questions more than it talks.
              </p>
            </div>

            <form className="start-form" onSubmit={(event) => void startSession(event)} noValidate>
              <div className="field field--subject">
                <span className="field-label">Subject</span>
                <SubjectCombobox
                  value={subject}
                  onChange={setSubject}
                  ariaLabel="Subject"
                  placeholder={`Search ${SUBJECT_COUNT} subjects`}
                />
              </div>

              <div className="start-form-row">
                <div className="field">
                  <label htmlFor="dash-grade" className="field-label">Grade level</label>
                  <select
                    id="dash-grade"
                    className="input select"
                    value={grade}
                    onChange={(event) => setGrade(event.target.value)}
                  >
                    {GRADE_LEVELS.map((item) => (
                      <option key={item} value={item}>{item === 'Other' ? 'Other / self-study' : item}</option>
                    ))}
                  </select>
                </div>
                <div className="field field--goal">
                  <label htmlFor="dash-goal" className="field-label">Today&apos;s goal <span className="optional">(optional)</span></label>
                  <input
                    id="dash-goal"
                    className="input"
                    type="text"
                    value={goal}
                    onChange={(event) => setGoal(event.target.value)}
                    placeholder="e.g. Chapter 7 quiz on Friday"
                    maxLength={240}
                    autoComplete="off"
                  />
                </div>
              </div>

              {quickPicks.length > 0 && (
                <div className="quick-subjects" aria-label="Quick subject picks">
                  <span>Quick picks</span>
                  <div className="quick-subject-buttons">
                    {quickPicks.map((item) => (
                      <button
                        key={item.slug}
                        type="button"
                        className={`chip-button ${subject === item.name ? 'is-active' : ''}`}
                        aria-pressed={subject === item.name}
                        onClick={() => setSubject(item.name)}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {startError && <p className="form-error" role="alert">{startError}</p>}

              <div className="start-actions">
                <button type="submit" className="btn btn-primary btn-lg" disabled={starting}>
                  {starting ? (
                    <><span className="spinner spinner--sm" aria-hidden="true" /> Opening your desk…</>
                  ) : (
                    <><Play size={18} aria-hidden="true" /> Start session</>
                  )}
                </button>
                <span className="start-actions-note">Free, like everything in Parley.</span>
              </div>
            </form>

            <div className="start-foot">
              <span><CheckCircle2 size={15} aria-hidden="true" /> No session limit in Parley</span>
              <span><UploadCloud size={15} aria-hidden="true" /> PDFs &amp; photos inside the session</span>
              <span><FileText size={15} aria-hidden="true" /> Recap saved at the end</span>
            </div>
          </section>

          <aside className="dash-side" aria-label="Your overview">
            <section className="panel key-panel-card">
              <div className="panel-head">
                <h2 className="h3">AI connection</h2>
                <Link to="/app/settings" className="text-btn"><Settings size={14} aria-hidden="true" /> Manage</Link>
              </div>
              <div className="provider-status-list">
                {geminiReady && (
                  <div className={`provider-status ${activeProvider === 'gemini' ? 'is-active' : ''}`}>
                    <span className="provider-dot provider-dot--gemini" aria-hidden="true" />
                    <div>
                      <strong>Google Gemini</strong>
                      <span>{keys.geminiModel}</span>
                    </div>
                    <span className="mini-badge">{activeProvider === 'gemini' ? 'Active' : 'Fallback'}</span>
                  </div>
                )}
                {groqReady && (
                  <div className={`provider-status ${activeProvider === 'groq' ? 'is-active' : ''}`}>
                    <span className="provider-dot provider-dot--groq" aria-hidden="true" />
                    <div>
                      <strong>Groq</strong>
                      <span>{keys.groqModel}</span>
                    </div>
                    <span className="mini-badge">{activeProvider === 'groq' ? 'Active' : 'Fallback'}</span>
                  </div>
                )}
              </div>
              <p className="panel-note">
                <KeyRound size={14} aria-hidden="true" /> Key stays in this browser. Requests go straight to the provider.
              </p>
            </section>

            <section className="panel recent-panel">
              <div className="panel-head">
                <h2 className="h3"><History size={17} aria-hidden="true" /> Recent sessions</h2>
                <Link to="/app/history" className="text-btn">View all <ArrowRight size={14} aria-hidden="true" /></Link>
              </div>
              {sessions === null ? (
                <p className="recent-loading">Loading your sessions…</p>
              ) : recent.length === 0 ? (
                <div className="recent-empty">
                  <span className="recent-empty-icon" aria-hidden="true"><Sparkles size={20} /></span>
                  <p>No sessions yet. Your first one starts on the left.</p>
                  <Link to="/subjects" className="text-link">Or browse all {SUBJECT_COUNT} subjects <ArrowRight size={15} aria-hidden="true" /></Link>
                </div>
              ) : (
                <ul className="recent-list">
                  {recent.map((session) => {
                    const to = session.status === 'active'
                      ? `/app/tutor?session=${encodeURIComponent(session.id)}`
                      : `/app/session/${encodeURIComponent(session.id)}`;
                    return (
                      <li key={session.id}>
                        <Link to={to} className="recent-item">
                          <div className="recent-item-top">
                            <span className="chip chip--blue">{session.subject}</span>
                            <span className={`status-pill ${session.status === 'active' ? 'status-pill--active' : ''}`}>
                              {session.status === 'active' ? 'In progress' : session.status === 'ended' ? 'Recap ready' : session.status}
                            </span>
                          </div>
                          <strong>{session.title}</strong>
                          <span className="recent-meta">
                            <Clock size={13} aria-hidden="true" /> {formatDate(session.updatedAt)}
                            {session.activeSeconds > 0 ? ` · ${formatDuration(session.activeSeconds)}` : ''}
                            {session.practiceSets.length > 0 ? ` · ${pluralize(session.practiceSets.length, 'practice set')}` : ''}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="panel snapshot-panel">
              <div className="panel-head">
                <h2 className="h3"><BarChart3 size={17} aria-hidden="true" /> At a glance</h2>
                <Link to="/app/progress" className="text-btn">Progress <ArrowRight size={14} aria-hidden="true" /></Link>
              </div>
              <div className="snapshot-stats">
                <div>
                  <strong>{allSessions.length}</strong>
                  <span>{allSessions.length === 1 ? 'Session' : 'Sessions'}</span>
                </div>
                <div>
                  <strong>{attempts.length}</strong>
                  <span>{attempts.length === 1 ? 'Problem tried' : 'Problems tried'}</span>
                </div>
                <div>
                  <strong>{accuracy === null ? '—' : `${accuracy}%`}</strong>
                  <span>Answer accuracy</span>
                </div>
              </div>
              {totalSeconds > 0 && (
                <p className="panel-note"><Clock size={14} aria-hidden="true" /> {formatDuration(totalSeconds)} of tutoring time on this device.</p>
              )}
              {attempts.length === 0 && (
                <p className="panel-note"><ListChecks size={14} aria-hidden="true" /> Practice results will show up here after your first set.</p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
