import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  Compass,
  FileText,
  Layers,
  ListChecks,
  MessageCircleQuestion,
  PenLine,
  Sigma,
} from 'lucide-react';
import { PageDoodle } from '../../components/PageDoodle';
import { PageHero, SectionHead, CtaBand, FaqList, FeatureGrid } from '../../components/MarketingUI';
import { SUBJECTS_BY_CATEGORY } from '../../data/subjects';
import { usePageMeta } from '../../hooks/usePageMeta';

const FAQ = [
  {
    q: 'What math courses does Parley cover?',
    a: 'Twenty-four math subjects: pre-algebra, Algebra 1 and 2, Geometry, Trigonometry, Precalculus, AP Precalculus, Calculus, AP Calculus AB and BC, Statistics, AP Statistics, Probability, Consumer Math, Discrete Math, Linear Algebra, Multivariable Calculus, Differential Equations, Number Theory, MathCounts, and Integrated Math 1–3. SAT Math, ACT Math, and competition math are in Test Prep.',
  },
  {
    q: 'Will Parley just give me the answer?',
    a: 'No. It asks what you notice, what you would try first, and what makes a step valid. Hints get more specific only when you need them. It does not write out a complete solution for you to copy.',
  },
  {
    q: 'Can I talk through a word problem or a diagram?',
    a: 'Yes. Speak or type the problem, or upload a photo of a worksheet or a PDF page. Parley can draw a diagram, number line, or graph on the shared whiteboard and ask you about it.',
  },
  {
    q: 'Does it help with SAT or ACT math?',
    a: 'Yes. SAT Math, PSAT Math, ACT Math, AMC 8/10/12, and AIME have their own entries in the catalog. Parley focuses on the reasoning step that broke, then gives you a similar problem to try.',
  },
  {
    q: 'What if I am behind in math?',
    a: 'Tell Parley where you got lost. It can step back to an earlier idea — fractions, negative numbers, solving equations — and rebuild from there instead of repeating the current lesson louder.',
  },
  {
    q: 'Can Parley check my work without giving away the answer?',
    a: 'Yes. Type or say the step you reached. It will tell you what is worth examining and ask a question about the next move. If you want a full check, the Practice tab can grade a final answer and explain it only after you get there.',
  },
  {
    q: 'Is the math tutor really free?',
    a: 'Yes. Every math subject and every feature are free. You use your own free Gemini or Groq API key, stored in this browser.',
  },
];

const COURSE_GROUPS = [
  { label: 'Middle school', names: ['Pre-Algebra', 'Arithmetic', 'MathCounts'] },
  { label: 'High school core', names: ['Algebra 1', 'Geometry', 'Algebra 2', 'Precalculus', 'Calculus', 'Statistics', 'Probability'] },
  { label: 'Advanced & AP', names: ['AP Precalculus', 'AP Calculus AB', 'AP Calculus BC', 'AP Statistics', 'Trigonometry', 'Discrete Math'] },
  { label: 'College-level & beyond', names: ['Linear Algebra', 'Multivariable Calculus', 'Differential Equations', 'Number Theory', 'Consumer Math'] },
];

export default function MathTutorPage() {
  usePageMeta(
    'Free AI math tutor for middle and high school — Parley',
    'Work through math out loud with Parley: pre-algebra through AP Calculus and Statistics. A Socratic voice tutor with a shared whiteboard. Free.',
  );
  const mathSubjects = SUBJECTS_BY_CATEGORY.Math;

  return (
    <>
      <PageHero
        tone="white"
        badge="Math tutor · Grades 6–12"
        title={<>Math makes sense when you <span className="marker">say it out loud.</span></>}
        lede="From first equations to AP Calculus. Parley asks for your next step, sketches the picture on a shared whiteboard, and never just hands over x."
        actions={
          <>
            <Link to="/app?subject=Algebra%201" className="btn btn-primary btn-lg">Start a math session <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link to="/subjects?category=Math" className="btn btn-secondary btn-lg">See all math courses</Link>
          </>
        }
        art={<PageDoodle kind="math" />}
      />

      <section className="section">
        <div className="container">
          <SectionHead
            kicker="What a session looks like"
            title="A tutor at the table, not an answer key."
            lede="Good math teaching is a rhythm: ask, listen, nudge, and ask the student to explain it back. Parley follows that rhythm out loud."
          />
          <div className="sequence-grid">
            {[
              { n: '1', title: 'Bring the problem.', text: 'Type it, say it, or upload a photo of the page. Tell Parley what you already tried.' },
              { n: '2', title: 'Say your first move.', text: 'Parley asks what you notice or what you would do first. There is no penalty for a guess.' },
              { n: '3', title: 'Get a hint, not the answer.', text: 'If you are stuck, the nudge gets a little more specific. It stops before the final result.' },
              { n: '4', title: 'Draw it out.', text: 'A number line, graph, or diagram appears on the board so the idea has a picture.' },
              { n: '5', title: 'Explain it back.', text: 'Once the answer emerges, Parley asks why the step works. That is where the learning sticks.' },
              { n: '6', title: 'Try a fresh one.', text: 'Practice builds a new problem from the same skill and checks your answer by meaning.' },
            ].map((step) => (
              <article className="sequence-card" key={step.n}>
                <span className="sequence-num">{step.n}</span>
                <h3 className="h3">{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <SectionHead
            kicker="Math courses"
            title="24 math subjects, one patient tutor."
            lede="Every course below is selectable in the app. Parley adapts its vocabulary, examples, and pacing to the level you choose."
          />
          <div className="course-groups">
            {COURSE_GROUPS.map((group) => (
              <div className="course-group" key={group.label}>
                <h3 className="course-group-label">{group.label}</h3>
                <div className="course-chip-list">
                  {group.names.map((name) => (
                    <Link key={name} to={`/app?subject=${encodeURIComponent(name)}`} className="course-chip">
                      {name} <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="soft-note">
            Looking for something else? Browse all {mathSubjects.length} math entries on the{' '}
            <Link to="/subjects?category=Math">subjects page</Link>, including SAT Math, ACT Math, and competition prep.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            kicker="Math tools in every session"
            title="See it, say it, sketch it, try it."
            lede="The same tools that help in a live tutoring session are part of every math session."
          />
          <FeatureGrid
            features={[
              { icon: <Calculator size={23} aria-hidden="true" />, title: 'Equations on the board', text: 'Parley writes the current equation, highlights one side, and asks what operation would keep it balanced.', accent: 'blue' },
              { icon: <PenLine size={23} aria-hidden="true" />, title: 'Diagrams and graphs', text: 'Triangles, number lines, circles, coordinate sketches, and arrows are drawn step by step while Parley talks.', accent: 'yellow' },
              { icon: <FileText size={23} aria-hidden="true" />, title: 'Your textbook pages', text: 'Upload a chapter PDF. Parley finds the relevant examples and references the page while you work.', accent: 'mint' },
              { icon: <ListChecks size={23} aria-hidden="true" />, title: 'Fresh practice', text: 'After a lesson, generate new problems on the same skill. A wrong answer gets a guiding hint before another try.', accent: 'coral' },
              { icon: <MessageCircleQuestion size={23} aria-hidden="true" />, title: 'Voice or typed', text: 'Math is easier to talk through than to type. Hold the mic, go hands-free, or type — every mode reaches the same tutor.', accent: 'blue' },
              { icon: <Layers size={23} aria-hidden="true" />, title: 'Prerequisite backtracking', text: 'If a mistake traces back to an earlier idea, Parley can pause the current problem and rebuild that foundation.', accent: 'yellow' },
            ]}
          />
        </div>
      </section>

      <section className="section bg-ink math-quote-section">
        <div className="container math-quote">
          <Sigma size={30} aria-hidden="true" />
          <blockquote>
            “A wrong answer is not a dead end. It is a clue about which idea to ask about next.”
          </blockquote>
          <p>That is the whole approach. It is also why Parley will not take the pencil out of your hand.</p>
          <div className="inline-actions">
            <Link to="/sat-tutor" className="text-link text-link--light">SAT math prep <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/act-tutor" className="text-link text-link--light">ACT math prep <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/research" className="text-link text-link--light">How we teach <Compass size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <FaqList items={FAQ} title="Questions about math tutoring" kicker="Math FAQ" />

      <CtaBand
        title="Bring the problem that would not budge."
        text="Say where you got stuck. Parley will ask the next small question — and draw it if that helps."
        primaryLabel="Start a math session"
        secondaryTo="/subjects?category=Math"
        secondaryLabel="Browse math courses"
      />
    </>
  );
}
