import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Info,
  Lightbulb,
  MessageCircleQuestion,
  PenLine,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PageDoodle } from '../../components/PageDoodle';
import { PageHero, SectionHead, CtaBand, FaqList } from '../../components/MarketingUI';
import { usePageMeta } from '../../hooks/usePageMeta';

const FAQ = [
  {
    q: 'Is Socratic tutoring proven to work?',
    a: 'Research on learning has long supported active methods such as explaining your reasoning, retrieving ideas from memory, and getting timely feedback. Those ideas are not controversial. What is harder to prove is that any specific AI product raises test scores. Parley does not claim that kind of evidence.',
  },
  {
    q: 'Has Parley run its own research study?',
    a: 'No. Parley is an independent project built by a student. It is not a research lab, has no Stanford partnership, and has not run a clinical trial. The teaching approach is based on well-known principles and on what makes a useful conversation, not on a proprietary study.',
  },
  {
    q: 'Why not just use a chatbot with a “be Socratic” prompt?',
    a: 'You could try. Parley does more of the job for you: it wraps the model in a teaching brief, sends your subject and grade, enforces one-question replies and structured whiteboard steps, searches uploaded pages, generates and grades practice, and saves a recap you can revisit.',
  },
  {
    q: 'What does “one question at a time” mean in practice?',
    a: 'It means a reply should not end with three tasks stacked together. Parley gives a short acknowledgment, at most one hint or explanation, and one question. That keeps the working memory load low and makes it clear what to answer next.',
  },
  {
    q: 'How does Parley know if I mastered something?',
    a: 'It only knows what it sees in this browser. Practice attempts are grouped by skill label and shown as a rough accuracy snapshot. It is a simple record, not a validated assessment. Use it as a conversation starter, not a grade.',
  },
  {
    q: 'Does the tutor really refuse to give the final answer?',
    a: 'The teaching prompt forbids final answers and complete worked solutions, and Parley has no button that reveals them. Like any AI system, it can occasionally make a mistake or over-explain. If you notice that, tell it to give you one smaller hint instead, or report the reply on GitHub.',
  },
];

export default function ResearchPage() {
  usePageMeta(
    'Research & the Socratic method, explained honestly — Parley',
    'How Parley teaches: one guiding question at a time, hints before answers, and explaining ideas back. What learning science supports, and what we do not claim.',
  );

  return (
    <>
      <PageHero
        tone="white"
        badge="Teaching approach · Plain and honest"
        title={<>Questions before answers. <span className="marker">No miracle claims.</span></>}
        lede="People learn more when they explain their thinking, retrieve ideas from memory, and get feedback that makes them think again. Parley turns that loop into a free tutor."
        actions={
          <>
            <Link to="/app" className="btn btn-primary btn-lg">See it in a session <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link to="/safety" className="btn btn-secondary btn-lg">Read the guardrails</Link>
          </>
        }
        art={<PageDoodle kind="research" />}
      />

      <section className="section">
        <div className="container">
          <SectionHead
            kicker="Four moves we build around"
            title="The method is simple. Doing it patiently is the hard part."
            lede="These ideas show up in tutoring, in writing centers, and in good classrooms. Parley is designed to make them the default rather than an occasional trick."
          />
          <div className="move-grid">
            <article className="move-card">
              <span className="icon-tile accent-blue"><Lightbulb size={22} aria-hidden="true" /></span>
              <h3 className="h3">Start with what you notice.</h3>
              <p>
                Before explaining, Parley asks what you already understand or where you would begin. Explaining your
                own starting point is already a form of learning.
              </p>
            </article>
            <article className="move-card">
              <span className="icon-tile accent-yellow"><MessageCircleQuestion size={22} aria-hidden="true" /></span>
              <h3 className="h3">Ask one useful question.</h3>
              <p>
                A reply usually has two parts: a short response and a single question. One question is easier to hold in
                mind than a list of instructions — and it gives you a turn to think.
              </p>
            </article>
            <article className="move-card">
              <span className="icon-tile accent-coral"><PenLine size={22} aria-hidden="true" /></span>
              <h3 className="h3">Reveal the smallest useful hint.</h3>
              <p>
                Hints are meant to bridge a gap, not erase it. Parley starts with a nudge, moves to a question about the
                next step, and stops before the final answer.
              </p>
            </article>
            <article className="move-card">
              <span className="icon-tile accent-green"><RotateCcw size={22} aria-hidden="true" /></span>
              <h3 className="h3">Ask you to explain it back.</h3>
              <p>
                When an answer arrives, the session is not over. Parley asks why the step works, what would change if a
                number were different, or how you would recognize the idea next time.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <SectionHead
            kicker="What learning science supports"
            title="Well-known principles, stated without hype."
            lede="We are careful about the word “research.” Here is the honest version of what Parley borrows from education research."
          />
          <div className="split-section">
            <div className="split-copy">
              <ul className="plain-checks plain-checks--large">
                <li>
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <span><strong>Self-explanation.</strong> Putting an idea into your own words helps you notice gaps. Parley regularly asks you to explain a step or rule back.</span>
                </li>
                <li>
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <span><strong>Retrieval practice.</strong> Trying to recall an idea before seeing the answer strengthens memory more than rereading it. Parley pauses instead of filling every silence.</span>
                </li>
                <li>
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <span><strong>Feedback on the process.</strong> “Wrong, try again” is not useful feedback. Parley points to the step or idea to examine and gives a hint that prompts a correction.</span>
                </li>
                <li>
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <span><strong>Managing cognitive load.</strong> One question at a time, short spoken replies, and a whiteboard picture keep the working memory free for the actual idea.</span>
                </li>
              </ul>
              <p className="soft-note">
                These are broad, widely discussed ideas in education. Parley has not measured its own effect on grades
                or test scores, and we will not pretend otherwise.
              </p>
            </div>
            <div className="split-table">
              <figure className="prompt-card">
                <div className="prompt-card-head">
                  <span className="prompt-dots" aria-hidden="true"><i /><i /><i /></span>
                  <figcaption>Inside the teaching prompt</figcaption>
                  <span className="chip chip--blue">Plain-language summary</span>
                </div>
                <ol className="prompt-rules">
                  <li>Never give the final answer, final value, final choice, or a complete worked solution — even if asked directly.</li>
                  <li>Ask exactly one guiding question at a time.</li>
                  <li>Keep replies speakable: usually two to four sentences.</li>
                  <li>When a step is wrong, point to it and ask what the student notices.</li>
                  <li>Give hints in increasing levels; stop before the final result.</li>
                  <li>Use the student&apos;s grade, subject, goal, uploads, and recent recaps.</li>
                  <li>Redirect off-topic or unsafe talk; stop for a safety check-in when needed.</li>
                </ol>
              </figure>
              <p className="tiny-note">
                This is a summary of the actual system prompt in the app. You can read the source in{' '}
                <a href="https://github.com/the-X-alien/parley-tutor/blob/main/src/lib/ai.ts" target="_blank" rel="noopener noreferrer" className="inline-link">src/lib/ai.ts</a>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            kicker="What we do not claim"
            title="Clear limits make a tool easier to trust."
            lede="There is enough hype around AI. Parley would rather be useful than sound impressive."
          />
          <div className="no-claim-list">
            {[
              { title: 'We are not a research lab.', text: 'Parley is an independent project built by a student. It has no research team, no investors, and no Stanford partnership or endorsement.' },
              { title: 'We have not proven score gains.', text: 'No tutor can promise a score increase from using an app. Use official practice tests and your own teacher’s feedback to judge progress.' },
              { title: 'The AI can be wrong.', text: 'A confident sentence is not proof. Check important facts, calculations, and historical claims against your textbook or teacher.' },
              { title: 'The “Socratic” label is not magic.', text: 'The method works when you actually think, answer, and explain. If you only want a finished answer to copy, a different tool will be faster — and you will learn less.' },
              { title: 'This is not a replacement for a person.', text: 'Teachers, tutors, parents, and counselors know things this app cannot. Parley is a practice partner, not a therapist or an emergency service.' },
            ].map((item) => (
              <div className="no-claim-item" key={item.title}>
                <span className="no-claim-icon" aria-hidden="true"><X size={16} strokeWidth={3} /></span>
                <div>
                  <h3 className="h4">{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <SectionHead
            kicker="How to tell it is working"
            title="Three self-checks that beat a vanity metric."
            lede="Forget minutes spent and messages sent. Ask yourself these after a session."
          />
          <div className="sign-grid">
            <article className="sign-card">
              <span className="sign-num">1</span>
              <ClipboardCheck size={24} aria-hidden="true" />
              <h3 className="h3">Can you explain the idea without the chat?</h3>
              <p>Close the tab and say the key step out loud. If you can, that is a good sign. If not, that is what to ask about next time.</p>
            </article>
            <article className="sign-card sign-card--blue">
              <span className="sign-num">2</span>
              <PenLine size={24} aria-hidden="true" />
              <h3 className="h3">Can you do a fresh problem alone?</h3>
              <p>Use the Practice tab after the lesson. A new problem with new numbers or wording is the real test of whether the idea transferred.</p>
            </article>
            <article className="sign-card">
              <span className="sign-num">3</span>
              <Info size={24} aria-hidden="true" />
              <h3 className="h3">Do you know where you got stuck?</h3>
              <p>Being able to name the confusing step is progress. Bring that sentence to your teacher or to the next Parley session.</p>
            </article>
          </div>
          <p className="soft-note">
            <ShieldCheck size={16} aria-hidden="true" /> Want to know how these choices show up in the product? Read{' '}
            <Link to="/safety">Safety &amp; privacy</Link> or try a <Link to="/app">free session</Link>.
          </p>
        </div>
      </section>

      <FaqList items={FAQ} title="Honest questions about the method" kicker="Research FAQ" />

      <CtaBand
        title="The method only works if you bring the thinking."
        text="That is the deal. Parley brings the questions, the board, and the patience. You bring the first step."
        primaryLabel="Try a Socratic session"
        secondaryTo="/safety"
        secondaryLabel="Read the safety guardrails"
      />
    </>
  );
}
