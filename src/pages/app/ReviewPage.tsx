import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Circle,
  CircleHelp,
  Clock,
  Download,
  FileText,
  Image as ImageIcon,
  LifeBuoy,
  ListChecks,
  MessageSquare,
  PenLine,
  RefreshCw,
} from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useApp } from '../../context/AppContext';
import { WhiteboardCanvas } from '../../components/app/WhiteboardCanvas';
import { RichText } from '../../components/RichText';
import { friendlyAiError, makeSummary, summarizeSession, transcriptForSummary } from '../../lib/ai';
import { getDocs, getSession, hasAnyUsableKey, putSession } from '../../lib/storage';
import type { ProviderId, StudyDoc, TutorSession } from '../../lib/types';
import {
  downloadDataUrl,
  formatDate,
  formatDateTime,
  formatDuration,
  pluralize,
  safeFilename,
  truncate,
} from '../../lib/utils';

const DIFFICULTY_LABEL: Record<'easy' | 'medium' | 'challenging', string> = {
  easy: 'Warm-up',
  medium: 'Standard',
  challenging: 'Challenge',
};

function providerLabel(provider?: ProviderId): string {
  if (provider === 'gemini') return 'Gemini';
  if (provider === 'groq') return 'Groq';
  return 'the AI provider';
}

export default function ReviewPage() {
  usePageMeta('Session recap — Parley', 'Review your Parley recap, conversation, whiteboard snapshot, uploads, and practice results.');

  const { activeProfile, keys } = useApp();
  const { id: sessionId } = useParams<{ id: string }>();
  const [session, setSession] = useState<TutorSession | null>(null);
  const [docs, setDocs] = useState<StudyDoc[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [regenLoading, setRegenLoading] = useState(false);
  const [regenError, setRegenError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!sessionId || !activeProfile) {
      setLoadState('missing');
      return;
    }
    setLoadState('loading');
    (async () => {
      try {
        const loaded = await getSession(sessionId);
        if (cancelled) return;
        if (!loaded || (activeProfile.role === 'student' && loaded.profileId !== activeProfile.id)) {
          setLoadState('missing');
          return;
        }
        const loadedDocs = await getDocs(loaded.uploadIds).catch(() => [] as StudyDoc[]);
        if (cancelled) return;
        setSession(loaded);
        setDocs(loadedDocs);
        setLoadState('ready');
      } catch {
        if (!cancelled) setLoadState('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId, activeProfile]);

  if (!activeProfile) {
    return <Navigate to="/sign-in" replace state={{ from: sessionId ? `/app/session/${sessionId}` : '/app/progress' }} />;
  }

  if (loadState === 'loading') {
    return (
      <div className="app-page">
        <div className="container">
          <div className="empty-state" role="status">
            <span className="spinner" aria-hidden="true" />
            <h1 className="h2">Opening the session…</h1>
            <p>Getting the recap, whiteboard, and uploads from this browser.</p>
          </div>
        </div>
      </div>
    );
  }

  if (loadState === 'missing' || loadState === 'error' || !session) {
    return (
      <div className="app-page">
        <div className="container">
          <div className="empty-state">
            <span className="icon-tile accent-blue"><BookOpen size={26} aria-hidden="true" /></span>
            <h1 className="h2">
              {loadState === 'missing' ? 'This session isn’t available.' : 'This session could not be opened.'}
            </h1>
            <p>
              {loadState === 'missing'
                ? 'It may have been deleted, or it belongs to another student profile on this browser.'
                : 'Local browser storage did not answer. Reload the page, or head back to your desk.'}
            </p>
            <div className="inline-actions">
              <Link to="/app" className="btn btn-primary">Back to your desk</Link>
              <Link to="/app/progress" className="btn btn-secondary">Open progress</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isGuardian = activeProfile.role === 'guardian';
  const isOwner = !isGuardian && session.profileId === activeProfile.id;
  const isEnded = session.status === 'ended';
  const summary = session.summary;
  const turnCount = session.turns.filter((turn) => turn.role !== 'safety').length;
  const backTo = isGuardian ? '/app/progress' : '/app/history';
  const backLabel = isGuardian ? 'Progress' : 'History';
  const userName = activeProfile.name.split(/\s+/)[0] || activeProfile.name;

  const recapColumns = summary
    ? [
        { title: 'What you covered', icon: BookOpen, items: summary.covered, empty: 'No topics were recorded.' },
        { title: 'What clicked', icon: CheckCircle2, items: summary.strengths, empty: 'Not clear yet — and that is okay.' },
        { title: 'Still shaky', icon: CircleHelp, items: summary.stuckOn, empty: 'Nothing stood out this time.' },
        { title: 'Next steps', icon: ArrowRight, items: summary.nextSteps, empty: 'Try one problem from this session again.' },
      ]
    : [];

  const canRegenerate =
    isEnded &&
    isOwner &&
    session.turns.some((turn) => turn.role === 'user') &&
    (!summary?.generatedByAI || Boolean(session.summaryError));

  async function regenerateRecap() {
    if (!session || regenLoading) return;
    const currentKeys = keys;
    if (!currentKeys || !hasAnyUsableKey(currentKeys)) {
      setRegenError('Connect a free AI key in Settings to write a recap with AI.');
      return;
    }
    setRegenLoading(true);
    setRegenError(null);
    try {
      const practiceSummary = session.practiceSets
        .flatMap((set) =>
          set.problems.map(
            (problem) =>
              `${problem.skill}: ${problem.attempts.some((attempt) => attempt.correct) ? 'solved' : 'not solved yet'} (${problem.attempts.length} ${problem.attempts.length === 1 ? 'try' : 'tries'})`,
          ),
        )
        .join('; ');
      const result = await summarizeSession({
        keys: currentKeys,
        subject: session.subject,
        grade: session.grade,
        goal: session.goal,
        transcript: transcriptForSummary(session.turns),
        practiceSummary,
      });
      const nextSummary = makeSummary(result.data, true);
      const updated: TutorSession = {
        ...session,
        title: nextSummary.title || session.title,
        summary: nextSummary,
        summaryError: false,
      };
      await putSession(updated);
      setSession(updated);
    } catch (error) {
      setRegenError(friendlyAiError(error));
    } finally {
      setRegenLoading(false);
    }
  }

  return (
    <div className="app-page review-page">
      <div className="container review-container">
        <Link to={backTo} className="back-home">
          <ChevronLeft size={16} aria-hidden="true" /> {backLabel}
        </Link>

        <header className="review-head">
          <div className="review-head-main">
            <div className="history-card-top">
              <span className="chip chip--blue">{session.subject}</span>
              <span className="chip chip--plain">{session.grade}</span>
              <span className={`status-pill ${isEnded ? '' : 'status-pill--active'}`.trim()}>
                {isEnded ? 'Recap ready' : 'In progress'}
              </span>
              {isGuardian && <span className="chip chip--plain">Guardian view</span>}
            </div>
            <h1 className="h1">{summary?.title || session.title}</h1>
            <div className="review-meta">
              <span><Clock size={14} aria-hidden="true" /> {formatDateTime(session.createdAt)}</span>
              <span>{formatDuration(session.activeSeconds)}</span>
              <span><MessageSquare size={14} aria-hidden="true" /> {pluralize(turnCount, 'message')}</span>
              {session.providerUsed && <span>{providerLabel(session.providerUsed)}</span>}
            </div>
          </div>
          <div className="review-head-actions">
            {isOwner && !isEnded && (
              <Link to={`/app/tutor?session=${encodeURIComponent(session.id)}`} className="btn btn-primary">
                Continue session <ArrowRight size={17} aria-hidden="true" />
              </Link>
            )}
            {isOwner && isEnded && (
              <Link to="/app" className="btn btn-primary">
                Start a new session <ArrowRight size={17} aria-hidden="true" />
              </Link>
            )}
            {isOwner && <Link to="/app/history" className="btn btn-secondary">All sessions</Link>}
            {isGuardian && <Link to="/app/progress" className="btn btn-secondary">Back to progress</Link>}
          </div>
        </header>

        {!isEnded && (
          <div className="review-active-banner" role="status">
            <Clock size={19} aria-hidden="true" />
            <div>
              <strong>This session is still in progress.</strong>
              <p>
                {isGuardian
                  ? 'A recap is written when the student ends the session. You can look at the conversation, whiteboard, and work so far below.'
                  : 'The recap is written when you end the session. Everything so far is already saved below.'}
              </p>
            </div>
          </div>
        )}

        {session.safetyFlags.length > 0 && (
          <section className="review-card review-safety-card" aria-labelledby="review-safety-title">
            <div className="review-card-head">
              <h2 id="review-safety-title" className="h3"><LifeBuoy size={19} aria-hidden="true" /> Safety check-in</h2>
            </div>
            <p className="review-safety-intro">
              Parley paused a lesson for a safety check-in. A pause is a prompt for a real conversation — not a diagnosis
              or an emergency alert. {isGuardian ? 'Please check in with your student today.' : 'Consider talking with a trusted adult today.'}
            </p>
            <ul className="safety-flag-list">
              {session.safetyFlags.map((flag) => (
                <li key={flag.id}>
                  <strong>{flag.message}</strong>
                  <span>{formatDateTime(flag.createdAt)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {summary ? (
          <section className="review-recap" aria-labelledby="recap-title">
            <div className="recap-summary-card">
              <div className="recap-summary-head">
                <div>
                  <span className="kicker">The recap</span>
                  <h2 id="recap-title" className="h2">What happened in this session</h2>
                </div>
                <span className="chip chip--plain">{summary.generatedByAI ? `Written by ${providerLabel(session.providerUsed)}` : 'Saved recap'}</span>
              </div>
              <p className="recap-summary-text">{summary.summary}</p>
              <p className="recap-source-note">
                {summary.generatedByAI
                  ? `This recap was written by ${providerLabel(session.providerUsed)} from this session’s transcript and practice results. It can still make mistakes.`
                  : session.summaryError
                    ? 'The AI recap could not be generated, so this is a basic recap saved on your device.'
                    : 'This is a basic recap saved on your device. Ask Parley about the topic in a new session for a fuller picture.'}
              </p>
              {regenError && <p className="form-error" role="alert">{regenError}</p>}
              {canRegenerate && (
                <div className="recap-regen">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => void regenerateRecap()} disabled={regenLoading}>
                    {regenLoading ? (
                      <><span className="spinner spinner--sm" aria-hidden="true" /> Writing recap…</>
                    ) : (
                      <><RefreshCw size={15} aria-hidden="true" /> {session.summaryError ? 'Try the recap again' : 'Write recap with AI'}</>
                    )}
                  </button>
                  <span>Uses your connected free AI key and this session&apos;s transcript.</span>
                </div>
              )}
            </div>

            <div className="recap-columns">
              {recapColumns.map((column) => {
                const Icon = column.icon;
                return (
                  <article key={column.title} className="recap-column">
                    <h3 className="h4"><Icon size={17} aria-hidden="true" /> {column.title}</h3>
                    {column.items.length > 0 ? (
                      <ul>
                        {column.items.map((item, index) => (
                          <li key={`${item}-${index}`}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="recap-empty">{column.empty}</p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="review-card review-pending" aria-labelledby="pending-title">
            <div className="review-card-head">
              <h2 id="pending-title" className="h3"><FileText size={19} aria-hidden="true" /> Recap</h2>
            </div>
            <p>
              {isEnded
                ? 'No recap was saved for this session. If there are messages, you can try writing one with your connected AI key.'
                : 'No recap yet. When the student chooses “End session”, Parley writes a short recap and saves a whiteboard snapshot here.'}
            </p>
            {regenError && <p className="form-error" role="alert">{regenError}</p>}
            {canRegenerate && (
              <button type="button" className="btn btn-secondary" onClick={() => void regenerateRecap()} disabled={regenLoading}>
                {regenLoading ? (
                  <><span className="spinner spinner--sm" aria-hidden="true" /> Writing recap…</>
                ) : (
                  <><RefreshCw size={16} aria-hidden="true" /> Write recap with AI</>
                )}
              </button>
            )}
          </section>
        )}

        <div className="review-grid">
          <section className="review-card review-transcript" aria-labelledby="review-talk-title">
            <div className="review-card-head">
              <h2 id="review-talk-title" className="h3"><MessageSquare size={19} aria-hidden="true" /> Conversation</h2>
              <span>{pluralize(turnCount, 'message')}</span>
            </div>
            {session.turns.length === 0 ? (
              <p className="review-empty-text">No messages were sent in this session.</p>
            ) : (
              <div className="review-turns">
                {session.turns.map((turn) => {
                  if (turn.role === 'user') {
                    return (
                      <div key={turn.id} className="review-turn review-turn--user">
                        <span className="review-turn-label">{isGuardian ? 'Student' : 'You'}</span>
                        <div className="review-user-bubble">{turn.text}</div>
                        {turn.attachments && turn.attachments.length > 0 && (
                          <div className="msg-attachments">
                            {turn.attachments.map((attachment) => (
                              <span key={attachment.docId} className="attachment-chip">
                                <FileText size={12} aria-hidden="true" /> {truncate(attachment.name, 30)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }
                  if (turn.role === 'safety') {
                    return (
                      <div key={turn.id} className="review-turn review-turn--safety">
                        <div className="review-safety-inline">
                          <LifeBuoy size={18} aria-hidden="true" />
                          <div>
                            <strong>Safety pause</strong>
                            <p>{turn.text.replace(/\n\n/g, ' ')}</p>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div key={turn.id} className="review-turn review-turn--tutor">
                      <span className="review-turn-label">
                        Parley{turn.provider ? ` · ${providerLabel(turn.provider)}` : ''}
                      </span>
                      <div className="review-tutor-bubble">
                        <RichText text={turn.text} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="review-side">
            <section className="review-card" aria-labelledby="review-board-title">
              <div className="review-card-head">
                <h2 id="review-board-title" className="h3"><PenLine size={19} aria-hidden="true" /> Whiteboard</h2>
                {session.snapshot && (
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => {
                      if (session.snapshot) {
                        downloadDataUrl(session.snapshot, `${safeFilename(session.title)}-whiteboard.png`);
                      }
                    }}
                  >
                    <Download size={14} aria-hidden="true" /> Download PNG
                  </button>
                )}
              </div>
              {session.board.length > 0 ? (
                <>
                  <WhiteboardCanvas commands={session.board} readOnly />
                  <p className="review-fine">
                    {pluralize(session.board.length, 'mark')} saved in {session.turns.filter((turn) => turn.role === 'tutor').length > 0 ? 'this session' : 'the snapshot'}.
                    Student strokes are saved alongside Parley&apos;s sketches.
                  </p>
                </>
              ) : (
                <p className="review-empty-text">Nothing was drawn on the whiteboard in this session.</p>
              )}
            </section>

            <section className="review-card" aria-labelledby="review-materials-title">
              <div className="review-card-head">
                <h2 id="review-materials-title" className="h3"><FileText size={19} aria-hidden="true" /> Uploads</h2>
                <span>{pluralize(docs.length, 'file')}</span>
              </div>
              {docs.length === 0 ? (
                <p className="review-empty-text">No files were uploaded in this session.</p>
              ) : (
                <ul className="review-docs">
                  {docs.map((doc) => (
                    <li key={doc.id} className="review-doc">
                      <div className="review-doc-row">
                        <span className="doc-thumb" aria-hidden="true">
                          {doc.kind === 'image' && doc.dataUrl ? <img src={doc.dataUrl} alt="" /> : <FileText size={19} />}
                        </span>
                        <div>
                          <strong>{truncate(doc.name, 42)}</strong>
                          <span>
                            {doc.kind === 'pdf'
                              ? `${pluralize(doc.pageCount ?? 0, 'page')} · ${pluralize(doc.chunkCount ?? doc.chunks?.length ?? 0, 'passage')}`
                              : `Image · ${doc.mime.replace('image/', '').toUpperCase()}`}
                          </span>
                        </div>
                      </div>
                      {doc.kind === 'pdf' && doc.chunks?.[0] && (
                        <details className="review-doc-details">
                          <summary>Preview first extracted passage (page {doc.chunks[0].page})</summary>
                          <p>{truncate(doc.chunks[0].text, 520)}</p>
                        </details>
                      )}
                      {doc.kind === 'image' && doc.dataUrl && (
                        <details className="review-doc-details">
                          <summary><ImageIcon size={13} aria-hidden="true" /> View image</summary>
                          <img className="review-doc-image" src={doc.dataUrl} alt={`Uploaded image ${doc.name}`} />
                        </details>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <p className="review-fine">Uploads are stored in this browser with the session and are removed if you delete it.</p>
            </section>

            <section className="review-card" aria-labelledby="review-practice-title">
              <div className="review-card-head">
                <h2 id="review-practice-title" className="h3"><ListChecks size={19} aria-hidden="true" /> Practice</h2>
                <span>{pluralize(session.practiceSets.length, 'set')}</span>
              </div>
              {session.practiceSets.length === 0 ? (
                <p className="review-empty-text">No practice sets were generated in this session.</p>
              ) : (
                <div className="review-practice-sets">
                  {session.practiceSets.map((set) => {
                    const solved = set.problems.filter((problem) => problem.attempts.some((attempt) => attempt.correct)).length;
                    return (
                      <div key={set.id} className="review-practice-set">
                        <div className="review-practice-head">
                          <div>
                            <strong>{set.topic}</strong>
                            <span>{formatDate(set.createdAt)} · {set.problems.length} problems</span>
                          </div>
                          <span className="chip chip--plain">{solved} of {set.problems.length} solved</span>
                        </div>
                        <ul className="review-problems">
                          {set.problems.map((problem) => {
                            const isSolved = problem.attempts.some((attempt) => attempt.correct);
                            return (
                              <li key={problem.id} className="review-problem">
                                <span className={`review-problem-status ${isSolved ? 'is-solved' : ''}`.trim()} aria-hidden="true">
                                  {isSolved ? <CheckCircle2 size={17} /> : <Circle size={15} />}
                                </span>
                                <div className="review-problem-main">
                                  <div className="review-problem-meta">
                                    <span className={`chip chip--${problem.difficulty}`}>{DIFFICULTY_LABEL[problem.difficulty]}</span>
                                    <span className="chip chip--plain">{problem.skill}</span>
                                    <span className="review-problem-state">{isSolved ? 'Solved' : problem.attempts.length > 0 ? 'Tried, not solved yet' : 'Not tried'}</span>
                                  </div>
                                  <div className="review-problem-question"><RichText text={problem.question} /></div>
                                  {problem.attempts.length > 0 && (
                                    <ul className="review-attempts">
                                      {problem.attempts.map((attempt, index) => (
                                        <li key={attempt.id} className={attempt.correct ? 'is-correct' : 'is-wrong'}>
                                          <strong>Attempt {index + 1}: “{truncate(attempt.answer, 70)}” — {attempt.correct ? 'Correct' : 'Not quite'}</strong>
                                          <span>{attempt.feedback}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                  {isSolved && problem.explanation && (
                                    <details className="review-doc-details">
                                      <summary>Why it works</summary>
                                      <div className="review-explanation"><RichText text={problem.explanation} /></div>
                                    </details>
                                  )}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="review-fine">Correctness is checked by an AI model for meaning. It can occasionally misjudge an answer — ask your teacher about anything that looks wrong.</p>
            </section>
          </div>
        </div>

        <footer className="review-footer">
          <p>
            {isGuardian
              ? `Viewing this session as a guardian on this browser. ${userName} controls the student profile.`
              : 'This recap is saved only in this browser. Clearing site data removes it.'}
          </p>
          <div className="inline-actions">
            {isOwner && isEnded && (
              <Link to={`/app?subject=${encodeURIComponent(session.subject)}`} className="btn btn-secondary">
                Study {session.subject} again
              </Link>
            )}
            <Link to={backTo} className="btn btn-ghost">{backLabel}</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
