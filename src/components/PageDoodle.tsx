import type { ReactNode } from 'react';
import {
  ArrowRight,
  AudioLines,
  BadgeCheck,
  BookOpen,
  Calculator,
  CheckCircle2,
  CircleHelp,
  FileText,
  LockKeyhole,
  MessageCircleQuestion,
  PenLine,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

type DoodleKind =
  | 'ai'
  | 'voice'
  | 'math'
  | 'sat'
  | 'act'
  | 'subjects'
  | 'pricing'
  | 'research'
  | 'safety'
  | 'about'
  | 'custom';

function WaveBars({ count = 5 }: { count?: number }) {
  return (
    <span className="doodle-wave" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <span key={index} style={{ animationDelay: `${index * 0.12}s` }} />
      ))}
    </span>
  );
}

export function PageDoodle({ kind }: { kind: DoodleKind }) {
  let main: ReactNode;
  let chipA: ReactNode;
  let chipB: ReactNode;

  if (kind === 'voice') {
    main = (
      <>
        <div className="doodle-top">
          <span className="doodle-label"><AudioLines size={16} aria-hidden="true" /> Live exchange</span>
          <WaveBars count={6} />
        </div>
        <div className="doodle-chat">
          <div className="doodle-bubble doodle-bubble--student">Wait, why do I subtract 7?</div>
          <div className="doodle-bubble doodle-bubble--tutor">
            Good question. What would make the left side simpler?
          </div>
        </div>
        <div className="doodle-mic-row">
          <span className="doodle-mic"><AudioLines size={20} aria-hidden="true" /></span>
          <span>Listening while you think</span>
        </div>
      </>
    );
    chipA = <><Sparkles size={15} aria-hidden="true" /> Interrupt any time</>;
    chipB = <>Push-to-talk or hands-free</>;
  } else if (kind === 'math') {
    main = (
      <>
        <div className="doodle-top">
          <span className="doodle-label"><Calculator size={16} aria-hidden="true" /> Algebra 1</span>
          <span className="doodle-pill">step 1 of 3</span>
        </div>
        <div className="doodle-equation">3x + 7 = 19</div>
        <div className="doodle-step-row">
          <span>What should we do to the +7?</span>
        </div>
        <svg viewBox="0 0 320 150" className="doodle-svg" aria-hidden="true">
          <path d="M40 120 L260 120 L260 30" fill="none" stroke="#14213D" strokeWidth="5" strokeLinecap="round" />
          <path d="M40 120 L260 30" fill="none" stroke="#2B4DF7" strokeWidth="5" strokeLinecap="round" />
          <path d="M226 120 L226 86 L260 86" fill="none" stroke="#D94132" strokeWidth="4" strokeLinecap="round" />
          <text x="150" y="145" textAnchor="middle" fontSize="18" fontWeight="700" fill="#0E8A5F">6</text>
          <text x="278" y="82" fontSize="18" fontWeight="700" fill="#2B4DF7">8</text>
          <text x="132" y="62" fontSize="18" fontWeight="700" fill="#D94132">x?</text>
        </svg>
      </>
    );
    chipA = <><PenLine size={15} aria-hidden="true" /> Drawn on the board</>;
    chipB = <>One question at a time</>;
  } else if (kind === 'sat') {
    main = (
      <>
        <div className="doodle-top">
          <span className="doodle-label"><FileText size={16} aria-hidden="true" /> SAT Math · practice</span>
          <span className="doodle-pill">No timer pressure</span>
        </div>
        <p className="doodle-question">
          If 2x + 5 = 17, what is the value of x?
        </p>
        <div className="doodle-options" aria-hidden="true">
          <span>A</span><span>B</span><span className="is-picked">C</span><span>D</span>
        </div>
        <div className="doodle-callout">
          <MessageCircleQuestion size={18} aria-hidden="true" /> Before choosing C, how could you undo the +5?
        </div>
      </>
    );
    chipA = <><CheckCircle2 size={15} aria-hidden="true" /> All 4 Math domains</>;
    chipB = <>Math + Reading &amp; Writing</>;
  } else if (kind === 'act') {
    main = (
      <>
        <div className="doodle-top">
          <span className="doodle-label"><BookOpen size={16} aria-hidden="true" /> ACT English</span>
          <span className="doodle-pill">Explain the rule</span>
        </div>
        <p className="doodle-question">
          The lab group finished the experiment, <mark>they</mark> wrote up the results.
        </p>
        <div className="doodle-rule-row">
          <span className="doodle-rule-tag">Run-on?</span>
          <span>What could join these two complete thoughts?</span>
        </div>
        <div className="doodle-equation doodle-equation--small">? + ? = one clear sentence</div>
      </>
    );
    chipA = <><BadgeCheck size={15} aria-hidden="true" /> Math + English</>;
    chipB = <>Fresh practice sets</>;
  } else if (kind === 'subjects') {
    main = (
      <>
        <div className="doodle-top">
          <span className="doodle-label"><BookOpen size={16} aria-hidden="true" /> Pick your subject</span>
          <span className="doodle-pill">177 total</span>
        </div>
        <div className="doodle-chip-cloud">
          <span>Algebra 2</span><span>AP Biology</span><span>Spanish 2</span><span>SAT Math</span>
          <span>World History</span><span>Python</span><span>IB Physics SL</span><span>Geometry</span>
          <span>Music Theory</span><span>Personal Finance</span><span>Creative Writing</span>
        </div>
      </>
    );
    chipA = <><Sparkles size={15} aria-hidden="true" /> Math to IB</>;
    chipB = <>Search all 177</>;
  } else if (kind === 'pricing') {
    main = (
      <>
        <div className="doodle-top">
          <span className="doodle-label"><BadgeCheck size={16} aria-hidden="true" /> The whole plan</span>
          <span className="doodle-pill">Forever</span>
        </div>
        <div className="doodle-price">$0</div>
        <p className="doodle-question">Every feature. Every subject. No paywall hiding in the next tab.</p>
        <div className="doodle-callout"><CheckCircle2 size={18} aria-hidden="true" /> No card. No billing page. Nothing to cancel.</div>
      </>
    );
    chipA = <><LockKeyhole size={15} aria-hidden="true" /> Your key stays in your browser</>;
    chipB = <>Free tier from Google AI Studio</>;
  } else if (kind === 'research') {
    main = (
      <>
        <div className="doodle-top">
          <span className="doodle-label"><CircleHelp size={16} aria-hidden="true" /> The teaching loop</span>
          <span className="doodle-pill">Honest version</span>
        </div>
        <ol className="doodle-loop">
          <li><span>1</span> Ask what they notice</li>
          <li><span>2</span> Listen to the reasoning</li>
          <li><span>3</span> Offer the smallest useful hint</li>
          <li><span>4</span> Ask them to explain it back</li>
        </ol>
        <p className="doodle-footnote">No miracle claims. Just a patient loop.</p>
      </>
    );
    chipA = <><MessageCircleQuestion size={15} aria-hidden="true" /> Questions before answers</>;
    chipB = <>Built to be checked</>;
  } else if (kind === 'safety') {
    main = (
      <>
        <div className="doodle-top">
          <span className="doodle-label"><ShieldCheck size={16} aria-hidden="true" /> By design</span>
          <span className="doodle-pill">Plain terms</span>
        </div>
        <ul className="doodle-safety-list">
          <li><CheckCircle2 size={18} aria-hidden="true" /> Stays on the lesson</li>
          <li><CheckCircle2 size={18} aria-hidden="true" /> No final answers or live-test help</li>
          <li><CheckCircle2 size={18} aria-hidden="true" /> Sessions saved in this browser only</li>
          <li><CheckCircle2 size={18} aria-hidden="true" /> No ads, trackers, or data selling</li>
        </ul>
        <p className="doodle-footnote">Parley is a tutor, not a therapist or an emergency service.</p>
      </>
    );
    chipA = <><LockKeyhole size={15} aria-hidden="true" /> Local-first</>;
    chipB = <>Clear about what is stored</>;
  } else if (kind === 'about') {
    main = (
      <>
        <div className="doodle-top">
          <span className="doodle-label"><Users size={16} aria-hidden="true" /> Built by a student</span>
          <span className="doodle-pill">Milpitas, CA</span>
        </div>
        <div className="doodle-person">
          <span className="doodle-avatar">DD</span>
          <div>
            <strong>Dhiaan Dave</strong>
            <span>9th grade · Milpitas High School</span>
          </div>
        </div>
        <p className="doodle-question">
          “I wanted the kind of tutor families pay for to be free and open to anyone.”
        </p>
        <div className="doodle-callout"><BadgeCheck size={18} aria-hidden="true" /> No investors. No subscriptions. No fine print.</div>
      </>
    );
    chipA = <><Sparkles size={15} aria-hidden="true" /> Made for students</>;
    chipB = <>Open source</>;
  } else if (kind === 'custom') {
    main = (
      <>
        <div className="doodle-top">
          <span className="doodle-label"><Sparkles size={16} aria-hidden="true" /> Your session, your shape</span>
          <span className="doodle-pill">No application</span>
        </div>
        <div className="doodle-plan">
          <div><span>Subject</span><strong>Algebra 1</strong></div>
          <div><span>Grade</span><strong>Grade 9</strong></div>
          <div><span>Today&apos;s goal</span><strong>Quadratic equations quiz</strong></div>
          <div><span>Material</span><strong>Chapter 7 notes.pdf</strong></div>
        </div>
        <p className="doodle-footnote">Upload your syllabus or textbook. The tutor uses it as context.</p>
      </>
    );
    chipA = <><FileText size={15} aria-hidden="true" /> Upload a PDF or photo</>;
    chipB = <>Starts in seconds</>;
  } else {
    main = (
      <>
        <div className="doodle-top">
          <span className="doodle-label"><Sparkles size={16} aria-hidden="true" /> A tutoring turn</span>
          <span className="doodle-pill">Socratic</span>
        </div>
        <div className="doodle-flow">
          <div><span>Student asks</span><strong>“I don&apos;t get this step.”</strong></div>
          <ArrowRight size={18} aria-hidden="true" />
          <div><span>Parley asks</span><strong>“What changes if you do the same thing to both sides?”</strong></div>
          <ArrowRight size={18} aria-hidden="true" />
          <div><span>Student explains</span><strong>“The equation stays balanced.”</strong></div>
        </div>
        <p className="doodle-footnote">One question at a time. The next step stays yours.</p>
      </>
    );
    chipA = <><MessageCircleQuestion size={15} aria-hidden="true" /> Questions before answers</>;
    chipB = <>Voice + whiteboard + uploads</>;
  }

  return (
    <div className={`doodle doodle--${kind}`} aria-hidden="true">
      <div className="doodle-card">{main}</div>
      <div className="doodle-chip doodle-chip--a">{chipA}</div>
      <div className="doodle-chip doodle-chip--b">{chipB}</div>
    </div>
  );
}
