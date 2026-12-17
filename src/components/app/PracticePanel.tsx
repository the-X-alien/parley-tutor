import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  ListChecks,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { RichText } from '../RichText';
import {
  evaluatePracticeAnswer,
  friendlyAiError,
  generatePractice,
  isAbortError,
} from '../../lib/ai';
import type {
  PracticeProblem,
  PracticeSet,
  ProviderId,
  ProviderKeys,
} from '../../lib/types';
import { uid } from '../../lib/utils';

export interface PracticeContext {
  transcript: string;
  goal: string;
  materialContext: string;
}

interface PracticePanelProps {
  sets: PracticeSet[];
  subject: string;
  grade: string;
  keys: ProviderKeys;
  getContext: () => PracticeContext;
  onAddSet: (set: PracticeSet) => void;
  onUpdateSet: (set: PracticeSet) => void;
}

type Difficulty = PracticeProblem['difficulty'];

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Warm-up',
  medium: 'Standard',
  challenging: 'Challenge',
};

function providerLabel(provider?: ProviderId): string {
  if (provider === 'groq') return 'Groq';
  if (provider === 'gemini') return 'Gemini';
  return '';
}

export function PracticePanel({
  sets,
  subject,
  grade,
  keys,
  getContext,
  onAddSet,
  onUpdateSet,
}: PracticePanelProps) {
  const [activeSetId, setActiveSetId] = useState<string | null>(sets.length ? sets[sets.length - 1].id : null);
  const [problemIndex, setProblemIndex] = useState(0);
  const [answerInput, setAnswerInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [hintOpen, setHintOpen] = useState<Record<string, boolean>>({});
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const activeSet = sets.find((set) => set.id === activeSetId) ?? sets[sets.length - 1] ?? null;
  const safeIndex = activeSet ? Math.min(problemIndex, Math.max(0, activeSet.problems.length - 1)) : 0;
  const currentProblem = activeSet?.problems[safeIndex] ?? null;
  const currentSolved = Boolean(currentProblem?.attempts.some((attempt) => attempt.correct));
  const allSolved = Boolean(activeSet && activeSet.problems.length > 0 && activeSet.problems.every((problem) => problem.attempts.some((attempt) => attempt.correct)));
  const solvedCount = activeSet
    ? activeSet.problems.filter((problem) => problem.attempts.some((attempt) => attempt.correct)).length
    : 0;

  const selectSet = (setId: string) => {
    setActiveSetId(setId);
    setProblemIndex(0);
    setAnswerInput('');
    setCheckError(null);
    setHintOpen({});
  };

  const generateNewSet = async () => {
    if (generating) return;
    setGenerating(true);
    setGenError(null);
    setCheckError(null);
    try {
      const context = getContext();
      const result = await generatePractice({
        keys,
        subject,
        grade,
        goal: context.goal,
        transcript: context.transcript,
        materialContext: context.materialContext,
      });
      if (!mountedRef.current) return;
      const newSet: PracticeSet = {
        id: uid('set'),
        topic: result.data.topic,
        createdAt: Date.now(),
        provider: result.provider,
        fallbackFrom: result.fallbackFrom,
        problems: result.data.problems.map((problem) => ({
          ...problem,
          id: uid('problem'),
          attempts: [],
        })),
      };
      onAddSet(newSet);
      setActiveSetId(newSet.id);
      setProblemIndex(0);
      setAnswerInput('');
      setHintOpen({});
    } catch (error) {
      if (isAbortError(error)) return;
      if (mountedRef.current) setGenError(friendlyAiError(error));
    } finally {
      if (mountedRef.current) setGenerating(false);
    }
  };

  const checkAnswer = async (event: FormEvent) => {
    event.preventDefault();
    if (!currentProblem || !activeSet || checking) return;
    const answer = answerInput.trim();
    if (!answer) return;
    setChecking(true);
    setCheckError(null);
    try {
      const result = await evaluatePracticeAnswer({
        keys,
        subject,
        grade,
        question: currentProblem.question,
        skill: currentProblem.skill,
        expectedAnswer: currentProblem.answer,
        explanation: currentProblem.explanation,
        studentAnswer: answer,
      });
      if (!mountedRef.current) return;
      const attempt = {
        id: uid('attempt'),
        answer,
        correct: result.data.correct,
        feedback: result.data.feedback,
        createdAt: Date.now(),
      };
      const updatedProblem: PracticeProblem = {
        ...currentProblem,
        attempts: [...currentProblem.attempts, attempt],
      };
      const updatedSet: PracticeSet = {
        ...activeSet,
        problems: activeSet.problems.map((problem) =>
          problem.id === currentProblem.id ? updatedProblem : problem,
        ),
      };
      onUpdateSet(updatedSet);
      if (result.data.correct) {
        setAnswerInput('');
      } else {
        setAnswerInput(answer);
      }
    } catch (error) {
      if (isAbortError(error)) return;
      if (mountedRef.current) setCheckError(friendlyAiError(error));
    } finally {
      if (mountedRef.current) setChecking(false);
    }
  };

  if (sets.length === 0 || !activeSet) {
    return (
      <div className="practice-panel">
        <div className="practice-empty">
          <span className="practice-empty-icon" aria-hidden="true"><ListChecks size={28} /></span>
          <h3 className="h3">Practice what you just learned.</h3>
          <p>
            Parley writes four fresh problems from this conversation, easiest first. Your answers are checked by
            meaning — not exact spelling — and a wrong answer gets a hint before another try.
          </p>
          <ul className="practice-points">
            <li><Sparkles size={16} aria-hidden="true" /> Built from this session, not a random worksheet</li>
            <li><Lightbulb size={16} aria-hidden="true" /> Ask for a nudge any time</li>
            <li><CheckCircle2 size={16} aria-hidden="true" /> Results feed your progress view</li>
          </ul>
          {genError && <div className="inline-error" role="alert"><span>{genError}</span></div>}
          <button type="button" className="btn btn-primary" onClick={() => void generateNewSet()} disabled={generating}>
            {generating ? <><span className="spinner spinner--sm" aria-hidden="true" /> Writing problems…</> : <><Sparkles size={17} aria-hidden="true" /> Generate 4 practice problems</>}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="practice-panel">
      <div className="practice-top">
        <div>
          <span className="kicker">Practice set</span>
          <h3 className="h4">{activeSet.topic}</h3>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => void generateNewSet()}
          disabled={generating}
        >
          {generating ? <><span className="spinner spinner--sm" aria-hidden="true" /> Writing…</> : <><RefreshCw size={15} aria-hidden="true" /> New set</>}
        </button>
      </div>

      {genError && <div className="inline-error" role="alert"><span>{genError}</span></div>}

      {sets.length > 1 && (
        <div className="practice-set-tabs" role="tablist" aria-label="Practice sets">
          {sets.map((set, index) => (
            <button
              key={set.id}
              type="button"
              role="tab"
              aria-selected={set.id === activeSet.id}
              className={`practice-set-tab ${set.id === activeSet.id ? 'is-active' : ''}`}
              onClick={() => selectSet(set.id)}
            >
              Set {index + 1}
            </button>
          ))}
        </div>
      )}

      <div className="practice-dots" role="group" aria-label="Problems in this set">
        {activeSet.problems.map((problem, index) => {
          const solved = problem.attempts.some((attempt) => attempt.correct);
          const tried = problem.attempts.length > 0;
          const state = solved ? 'solved' : tried ? 'tried' : 'new';
          return (
            <button
              key={problem.id}
              type="button"
              className={`practice-dot practice-dot--${state} ${index === safeIndex ? 'is-current' : ''}`}
              aria-label={`Problem ${index + 1}: ${solved ? 'solved' : tried ? 'tried, not solved yet' : 'not tried'}`}
              aria-current={index === safeIndex ? 'step' : undefined}
              onClick={() => {
                setProblemIndex(index);
                setAnswerInput('');
                setCheckError(null);
              }}
            >
              {solved ? <CheckCircle2 size={15} aria-hidden="true" /> : index + 1}
            </button>
          );
        })}
      </div>

      {allSolved && (
        <div className="practice-complete" role="status">
          <span className="practice-complete-icon"><CheckCircle2 size={22} aria-hidden="true" /></span>
          <div>
            <strong>Set complete — {solvedCount} of {activeSet.problems.length} solved.</strong>
            <span>Try a fresh set while the idea is fresh, or talk it through on the board.</span>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => void generateNewSet()} disabled={generating}>
            Practice another set
          </button>
        </div>
      )}

      {currentProblem && (
        <article className="problem-card">
          <div className="problem-meta">
            <span className="problem-count">Problem {safeIndex + 1} of {activeSet.problems.length}</span>
            <span className={`chip chip--${currentProblem.difficulty}`}>{DIFFICULTY_LABEL[currentProblem.difficulty]}</span>
            <span className="chip chip--plain">{currentProblem.skill}</span>
            {activeSet.provider && (
              <span className="problem-provider" title={activeSet.fallbackFrom ? `Fallback from ${providerLabel(activeSet.fallbackFrom)}` : undefined}>
                {providerLabel(activeSet.provider)}
              </span>
            )}
          </div>

          <div className="problem-question">
            <RichText text={currentProblem.question} />
          </div>

          {currentProblem.attempts.length > 0 && (
            <div className="attempt-list" aria-live="polite">
              {currentProblem.attempts.map((attempt, index) => (
                <div key={attempt.id} className={`attempt-box ${attempt.correct ? 'attempt-box--correct' : 'attempt-box--wrong'}`}>
                  <div className="attempt-head">
                    {attempt.correct ? <CheckCircle2 size={18} aria-hidden="true" /> : <XCircle size={18} aria-hidden="true" />}
                    <strong>{attempt.correct ? 'Correct' : `Not quite yet — attempt ${index + 1}`}</strong>
                  </div>
                  <p className="attempt-answer"><span>Your answer:</span> {attempt.answer}</p>
                  <p>{attempt.feedback}</p>
                </div>
              ))}
            </div>
          )}

          {currentSolved ? (
            <div className="problem-solved">
              {currentProblem.explanation && (
                <div className="problem-explanation">
                  <strong>Why it works</strong>
                  <RichText text={currentProblem.explanation} />
                </div>
              )}
              <div className="problem-actions">
                {safeIndex < activeSet.problems.length - 1 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setProblemIndex(safeIndex + 1);
                      setAnswerInput('');
                      setCheckError(null);
                    }}
                  >
                    Next problem
                  </button>
                ) : (
                  <button type="button" className="btn btn-secondary" onClick={() => setProblemIndex(0)}>
                    Review from problem 1
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="problem-hint-row">
                <button
                  type="button"
                  className="text-btn text-btn--hint"
                  aria-expanded={Boolean(hintOpen[currentProblem.id])}
                  onClick={() =>
                    setHintOpen((current) => ({ ...current, [currentProblem.id]: !current[currentProblem.id] }))
                  }
                >
                  <Lightbulb size={15} aria-hidden="true" />
                  {hintOpen[currentProblem.id] ? 'Hide nudge' : 'Need a nudge?'}
                </button>
              </div>
              {hintOpen[currentProblem.id] && (
                <div className="hint-box">
                  <strong>Nudge</strong>
                  <p>{currentProblem.hint}</p>
                </div>
              )}
              {checkError && <div className="inline-error" role="alert"><span>{checkError}</span></div>}
              <form className="answer-form" onSubmit={(event) => void checkAnswer(event)}>
                <label htmlFor={`practice-answer-${currentProblem.id}`} className="sr-only">Your answer</label>
                <input
                  id={`practice-answer-${currentProblem.id}`}
                  className="input"
                  type="text"
                  placeholder="Type your answer…"
                  value={answerInput}
                  onChange={(event) => setAnswerInput(event.target.value)}
                  disabled={checking}
                  autoComplete="off"
                />
                <button type="submit" className="btn btn-primary" disabled={!answerInput.trim() || checking}>
                  {checking ? <><span className="spinner spinner--sm" aria-hidden="true" /> Checking…</> : 'Check answer'}
                </button>
              </form>
              <p className="problem-footnote">A wrong answer will not reveal the final result. You will get a nudge and another try.</p>
            </>
          )}
        </article>
      )}
    </div>
  );
}
