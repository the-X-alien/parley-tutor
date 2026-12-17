import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  LifeBuoy,
  ListChecks,
  Target,
  Users,
} from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useApp } from '../../context/AppContext';
import { listSessions } from '../../lib/storage';
import type { TutorSession } from '../../lib/types';
import {
  firstName,
  formatDate,
  formatDuration,
  initials,
  pluralize,
  truncate,
} from '../../lib/utils';

interface SkillRow {
  skill: string;
  attempts: number;
  correct: number;
  accuracy: number;
  sessions: number;
}

function skillBucket(accuracy: number, attempts: number): { className: string; label: string } {
  if (attempts < 2) return { className: 'is-new', label: 'First look' };
  if (accuracy >= 80) return { className: 'is-solid', label: 'Solid' };
  if (accuracy >= 50) return { className: 'is-mid', label: 'Getting there' };
  return { className: 'is-low', label: 'Needs another look' };
}

export default function ProgressPage() {
  usePageMeta(
    'Progress — student & guardian view — Parley',
    'A simple local view of sessions, tutoring time, skills practiced, recaps, and safety check-ins. No remote monitoring.',
  );

  const { profiles, activeProfile } = useApp();
  const isGuardian = activeProfile?.role === 'guardian';
  const studentProfiles = profiles.filter((profile) => profile.role === 'student');
  const [selectedId, setSelectedId] = useState('');
  const [sessions, setSessions] = useState<TutorSession[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const targetProfile = isGuardian
    ? studentProfiles.find((profile) => profile.id === selectedId) ?? studentProfiles[0] ?? null
    : activeProfile;
  const targetId = targetProfile?.id ?? '';

  useEffect(() => {
    if (!targetId) {
      setSessions([]);
      setError(null);
      return;
    }
    let cancelled = false;
    setSessions(null);
    setError(null);
    listSessions(targetId)
      .then((list) => {
        if (!cancelled) setSessions(list);
      })
      .catch(() => {
        if (!cancelled) {
          setSessions([]);
          setError('Could not read progress from this browser’s storage. Private mode or blocked site data can cause this.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [targetId]);

  if (!activeProfile) return <Navigate to="/sign-in" replace />;

  const targetName = targetProfile ? firstName(targetProfile.name) : 'Student';

  if (isGuardian && !targetProfile) {
    return (
      <div className="app-page progress-page">
        <div className="container">
          <header className="page-head-row">
            <div>
              <span className="kicker">Guardian view · Progress</span>
              <h1 className="h1">A clear view of practice, on this device.</h1>
            </div>
            <Link to="/sign-in" className="btn btn-secondary"><Users size={16} aria-hidden="true" /> Switch profile</Link>
          </header>
          <div className="empty-state">
            <span className="icon-tile accent-blue"><Users size={26} aria-hidden="true" /></span>
            <h2 className="h2">No student profiles on this browser yet.</h2>
            <p>
              Guardian view reads the progress saved by student profiles on this same browser. Ask your student to make
              a student profile on this device, then switch back here. There is no remote login or email invite.
            </p>
            <Link to="/sign-in" className="btn btn-primary">Switch profile</Link>
          </div>
        </div>
      </div>
    );
  }

  const all = sessions ?? [];
  const ended = all.filter((session) => session.status === 'ended');
  const totalSeconds = all.reduce((sum, session) => sum + (session.activeSeconds || 0), 0);
  const problems = all.flatMap((session) => session.practiceSets.flatMap((set) => set.problems));
  const attempts = problems.flatMap((problem) => problem.attempts);
  const correctAttempts = attempts.filter((attempt) => attempt.correct).length;
  const accuracy = attempts.length ? Math.round((correctAttempts / attempts.length) * 100) : null;
  const solvedProblems = problems.filter((problem) => problem.attempts.some((attempt) => attempt.correct)).length;

  const skillMap = new Map<string, { skill: string; attempts: number; correct: number; sessions: Set<string> }>();
  for (const session of all) {
    for (const set of session.practiceSets) {
      for (const problem of set.problems) {
        if (problem.attempts.length === 0) continue;
        const label = problem.skill.trim() || 'General';
        const key = label.toLowerCase();
        let row = skillMap.get(key);
        if (!row) {
          row = { skill: label, attempts: 0, correct: 0, sessions: new Set<string>() };
          skillMap.set(key, row);
        }
        row.sessions.add(session.id);
        for (const attempt of problem.attempts) {
          row.attempts += 1;
          if (attempt.correct) row.correct += 1;
        }
      }
    }
  }
  const skills: SkillRow[] = Array.from(skillMap.values())
    .map((row) => ({
      skill: row.skill,
      attempts: row.attempts,
      correct: row.correct,
      accuracy: Math.round((row.correct / row.attempts) * 100),
      sessions: row.sessions.size,
    }))
    .sort((a, b) => b.attempts - a.attempts || a.skill.localeCompare(b.skill))
    .slice(0, 10);

  const subjectMap = new Map<string, { subject: string; count: number; seconds: number }>();
  for (const session of all) {
    const row = subjectMap.get(session.subject) ?? { subject: session.subject, count: 0, seconds: 0 };
    row.count += 1;
    row.seconds += session.activeSeconds || 0;
    subjectMap.set(session.subject, row);
  }
  const subjects = Array.from(subjectMap.values())
    .sort((a, b) => b.count - a.count || b.seconds - a.seconds)
    .slice(0, 6);
  const maxSubjectCount = Math.max(1, ...subjects.map((subject) => subject.count));

  const recaps = ended.filter((session) => session.summary).slice(0, 5);
  const safetyItems = all
    .flatMap((session) => session.safetyFlags.map((flag) => ({ flag, session })))
    .sort((a, b) => b.flag.createdAt - a.flag.createdAt);

  const stats = [
    {
      label: 'Sessions',
      value: String(all.length),
      sub: `${ended.length} ${ended.length === 1 ? 'recap' : 'recaps'} saved`,
      icon: BookOpen,
      accent: 'blue',
    },
    {
      label: 'Tutoring time',
      value: formatDuration(totalSeconds),
      sub: 'on this device',
      icon: Clock,
      accent: 'yellow',
    },
    {
      label: 'Practice accuracy',
      value: accuracy === null ? '—' : `${accuracy}%`,
      sub: attempts.length ? `${pluralize(attempts.length, 'answer check')}` : 'No practice yet',
      icon: Target,
      accent: 'green',
    },
    {
      label: 'Problems solved',
      value: problems.length ? `${solvedProblems} of ${problems.length}` : '—',
      sub: problems.length ? 'solved at any attempt' : 'Try a practice set',
      icon: CheckCircle2,
      accent: 'coral',
    },
  ];

  return (
    <div className="app-page progress-page">
      <div className="container">
        <header className="page-head-row">
          <div>
            <span className="kicker">{isGuardian ? 'Guardian view · Progress' : 'Progress · Student view'}</span>
            <h1 className="h1">{isGuardian ? 'A clear view of practice, on this device.' : 'Your work, at a glance.'}</h1>
            <p className="page-sub">
              {isGuardian
                ? 'Recaps, skills, and safety check-ins for the student profiles on this browser. No emails, no remote monitoring.'
                : 'Recaps, practice accuracy, and time from your sessions on this browser. Share this screen with a guardian when you want.'}
            </p>
          </div>
          <div className="progress-head-actions">
            {isGuardian ? (
              <Link to="/sign-in" className="btn btn-secondary"><Users size={16} aria-hidden="true" /> Switch profile</Link>
            ) : (
              <Link to="/app" className="btn btn-secondary">Back to desk</Link>
            )}
          </div>
        </header>

        {isGuardian && targetProfile && (
          <div className="guardian-bar">
            <div className="guardian-viewing">
              <span className="avatar">{initials(targetProfile.name)}</span>
              <div>
                <strong>{targetProfile.name}</strong>
                <span>{targetProfile.grade || 'Student'} · {studentProfiles.length > 1 ? 'Choose a student to view' : 'Only student profile on this browser'}</span>
              </div>
            </div>
            {studentProfiles.length > 1 && (
              <div className="guardian-select">
                <label htmlFor="guardian-student">Viewing</label>
                <select
                  id="guardian-student"
                  className="input select"
                  value={targetId}
                  onChange={(event) => setSelectedId(event.target.value)}
                >
                  {studentProfiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.name}{profile.grade ? ` · ${profile.grade}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        <p className="progress-note">
          <strong>What this is:</strong> a simple record of recaps, time, and answer checks from Parley sessions on this
          browser. <strong>What it is not:</strong> a validated assessment, a class grade, or remote monitoring. Small
          samples can look dramatic — one correct answer shows 100%. Use this page as a prompt for a conversation, not a
          verdict.
        </p>

        {error && (
          <div className="inline-error" role="alert"><span>{error}</span></div>
        )}

        {sessions === null ? (
          <div className="history-loading" role="status">
            <span className="spinner" aria-hidden="true" />
            <span>Loading progress…</span>
          </div>
        ) : all.length === 0 ? (
          <div className="empty-state progress-empty">
            <span className="icon-tile accent-blue"><BarChart3 size={26} aria-hidden="true" /></span>
            <h2 className="h2">
              {isGuardian ? `No sessions yet for ${targetName}.` : 'No sessions yet.'}
            </h2>
            <p>
              {isGuardian
                ? 'When your student finishes a session on this browser, the recap, practice results, and any safety check-ins will appear here.'
                : 'Finish a session and its recap, practice results, and tutoring time will show up here. Nothing leaves this browser unless you send it to your AI provider.'}
            </p>
            {isGuardian ? (
              <Link to="/sign-in" className="btn btn-secondary">Switch profile</Link>
            ) : (
              <div className="inline-actions">
                <Link to="/app" className="btn btn-primary">Start a session</Link>
                <Link to="/subjects" className="btn btn-secondary">Browse 177 subjects</Link>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="progress-stats">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <article key={stat.label} className="stat-card">
                    <span className={`icon-tile accent-${stat.accent}`} aria-hidden="true"><Icon size={20} /></span>
                    <div>
                      <span className="stat-label">{stat.label}</span>
                      <strong className="stat-value">{stat.value}</strong>
                      <span className="stat-sub">{stat.sub}</span>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="progress-grid">
              <section className="progress-card" aria-labelledby="skills-title">
                <div className="progress-card-head">
                  <h2 id="skills-title" className="h3"><Target size={18} aria-hidden="true" /> Skills practiced</h2>
                  <span>{skills.length > 0 ? 'Based on answer checks' : ''}</span>
                </div>
                {skills.length === 0 ? (
                  <p className="review-empty-text">
                    No practice answers yet. When a practice set is tried, accuracy by skill shows up here.
                  </p>
                ) : (
                  <>
                    <ul className="skill-list">
                      {skills.map((row) => {
                        const bucket = skillBucket(row.accuracy, row.attempts);
                        return (
                          <li key={row.skill} className="skill-row">
                            <div className="skill-row-head">
                              <strong>{row.skill}</strong>
                              <span>{row.accuracy}% · {pluralize(row.attempts, 'try', 'tries')}</span>
                            </div>
                            <div className="skill-bar" aria-hidden="true">
                              <span className={`skill-bar-fill ${bucket.className}`} style={{ width: `${row.accuracy}%` }} />
                            </div>
                            <div className="skill-row-foot">
                              <span className={`skill-tag ${bucket.className}`}>{bucket.label}</span>
                              <span>{row.correct} of {row.attempts} answer checks correct · {pluralize(row.sessions, 'session')}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                    <p className="progress-fine">
                      Accuracy counts every answer check, so a second try after a hint counts too. A “First look” label
                      means there is only one answer check so far.
                    </p>
                  </>
                )}
              </section>

              <section className="progress-card" aria-labelledby="subjects-title">
                <div className="progress-card-head">
                  <h2 id="subjects-title" className="h3"><BookOpen size={18} aria-hidden="true" /> Subjects &amp; time</h2>
                  <span>{pluralize(all.length, 'session')} total</span>
                </div>
                <ul className="subject-bars">
                  {subjects.map((subject) => (
                    <li key={subject.subject}>
                      <div className="subject-bar-head">
                        <strong>{subject.subject}</strong>
                        <span>{pluralize(subject.count, 'session')}{subject.seconds > 0 ? ` · ${formatDuration(subject.seconds)}` : ''}</span>
                      </div>
                      <div className="skill-bar" aria-hidden="true">
                        <span
                          className="skill-bar-fill is-blue"
                          style={{ width: `${Math.max(8, Math.round((subject.count / maxSubjectCount) * 100))}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="progress-fine">
                  Time is counted while a session is open on this browser. Parley does not track you anywhere else.
                </p>
              </section>
            </div>

            <div className="progress-grid">
              <section className="progress-card" aria-labelledby="recaps-title">
                <div className="progress-card-head">
                  <h2 id="recaps-title" className="h3"><ListChecks size={18} aria-hidden="true" /> Recent recaps</h2>
                  <span>{pluralize(recaps.length, 'recap')}</span>
                </div>
                {recaps.length === 0 ? (
                  <p className="review-empty-text">No finished sessions with recaps yet. Recaps appear here after a session ends.</p>
                ) : (
                  <ul className="progress-recap-list">
                    {recaps.map((session) => (
                      <li key={session.id}>
                        <Link to={`/app/session/${encodeURIComponent(session.id)}`} className="progress-recap">
                          <div className="progress-recap-top">
                            <span className="chip chip--blue">{session.subject}</span>
                            <span>{formatDate(session.updatedAt)}</span>
                          </div>
                          <strong>{session.summary?.title || session.title}</strong>
                          {session.summary?.summary && <p>{truncate(session.summary.summary, 170)}</p>}
                          {session.summary?.nextSteps?.[0] && (
                            <span className="progress-recap-next"><ArrowRight size={14} aria-hidden="true" /> Next: {truncate(session.summary.nextSteps[0], 100)}</span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="progress-fine">
                  {isGuardian
                    ? 'Open a recap to see the conversation, whiteboard snapshot, uploads, and practice work.'
                    : 'Open a recap to revisit the whiteboard, uploads, and practice work.'}
                </p>
              </section>

              <section className={`progress-card ${safetyItems.length > 0 ? 'progress-card--safety' : ''}`.trim()} aria-labelledby="safety-progress-title">
                <div className="progress-card-head">
                  <h2 id="safety-progress-title" className="h3"><LifeBuoy size={18} aria-hidden="true" /> Safety check-ins</h2>
                  <span>{safetyItems.length > 0 ? pluralize(safetyItems.length, 'check-in') : 'None recorded'}</span>
                </div>
                {safetyItems.length === 0 ? (
                  <p className="review-empty-text">
                    No safety pauses have been recorded on this browser. A pause is not a diagnosis or an alert — it is
                    a prompt to involve a trusted adult.
                  </p>
                ) : (
                  <ul className="safety-checkin-list">
                    {safetyItems.map(({ flag, session }) => (
                      <li key={flag.id}>
                        <div className="safety-checkin-top">
                          <strong><LifeBuoy size={16} aria-hidden="true" /> {flag.message}</strong>
                          <span>{formatDate(flag.createdAt)}</span>
                        </div>
                        <p>Recorded during: {session.title}</p>
                        <Link to={`/app/session/${encodeURIComponent(session.id)}`} className="text-link">
                          Open session <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="progress-fine">
                  If someone is in immediate danger, call 911. In the US, call or text 988 (Suicide &amp; Crisis Lifeline).
                  Parley cannot contact anyone or keep anyone safe on its own.
                </p>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
