import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ExternalLink,
  FileText,
  ListChecks,
  MessageCircleQuestion,
  PenLine,
  Repeat,
} from 'lucide-react';
import { PageDoodle } from '../../components/PageDoodle';
import { PageHero, SectionHead, CtaBand, FaqList, SmallPrint } from '../../components/MarketingUI';
import { usePageMeta } from '../../hooks/usePageMeta';

const FAQ = [
  {
    q: 'What does Parley cover for the ACT?',
    a: 'The main focus is ACT Math and ACT English, with a dedicated page and practice for each. ACT Reading and ACT Science are also in the subject catalog, so you can work on passages, data, and research summaries with the same tutor.',
  },
  {
    q: 'Is Parley updated for the enhanced ACT?',
    a: 'The subject list follows the enhanced ACT’s core reporting areas for Math and English. Test formats and timing can change, so confirm the latest details on the official ACT website before test day.',
  },
  {
    q: 'Will Parley give me the answer to a practice question?',
    a: 'No. It asks what the question is testing and how you would start. If a step goes wrong, it asks about that step. A similar fresh question follows so you can practice the fix.',
  },
  {
    q: 'How is this different from checking an answer key?',
    a: 'An answer key tells you which choice is right. Parley asks why the tempting choice looked right and what rule or relationship you missed. That is what helps you recognize the trap next time.',
  },
  {
    q: 'Can I upload my own ACT practice pages?',
    a: 'Yes, if you have the right to use them. Upload a PDF or a photo of a page, and Parley can use the text or image as context for your questions. Large PDFs are searched in your browser.',
  },
  {
    q: 'Is ACT prep really free?',
    a: 'Yes. ACT Math, ACT English, ACT Reading, ACT Science, and every other subject are free. You bring your own free Gemini or Groq API key; there is no card or subscription.',
  },
];

export default function ActTutorPage() {
  usePageMeta(
    'Free AI ACT tutor for Math and English — Parley',
    'Work through ACT Math and English out loud with a Socratic AI tutor. A shared whiteboard, fresh practice, and no answer-machine shortcuts. Free.',
  );

  return (
    <>
      <PageHero
        tone="paper"
        badge="ACT prep · Math + English"
        title={<>The ACT tutor who asks for your <span className="marker">reasoning first.</span></>}
        lede="Work through ACT Math and English out loud, one step at a time, with a shared whiteboard and fresh practice. Reading and Science practice is here too."
        actions={
          <>
            <Link to="/app?subject=ACT%20Math" className="btn btn-primary btn-lg">Start ACT prep — free <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link to="/app?subject=ACT%20English" className="btn btn-secondary btn-lg">Try ACT English</Link>
          </>
        }
        art={<PageDoodle kind="act" />}
      />

      <section className="section bg-white">
        <div className="container">
          <SectionHead
            kicker="Built around the test categories"
            title="Practice that matches how the ACT is organized."
            lede="Math and English have their own reporting areas. Pick the area that is costing you points, and Parley keeps the session there."
          />
          <div className="domain-grid">
            <article className="domain-card">
              <div className="domain-head">
                <span className="icon-tile accent-blue"><Calculator size={22} aria-hidden="true" /></span>
                <h3 className="h3">ACT Math</h3>
              </div>
              <ul className="domain-areas">
                {['Number & Quantity', 'Algebra', 'Functions', 'Geometry', 'Statistics & Probability', 'Integrating Essential Skills', 'Modeling'].map((area) => (
                  <li key={area}><CheckCircle2 size={17} aria-hidden="true" /> {area}</li>
                ))}
              </ul>
              <p>
                Bring a problem you missed. Parley asks what the question is asking, helps you choose a strategy, and
                sketches the setup so the relationship is visible.
              </p>
            </article>
            <article className="domain-card">
              <div className="domain-head">
                <span className="icon-tile accent-yellow"><BookOpen size={22} aria-hidden="true" /></span>
                <h3 className="h3">ACT English</h3>
              </div>
              <ul className="domain-areas">
                {['Production of Writing', 'Knowledge of Language', 'Conventions of Standard English'].map((area) => (
                  <li key={area}><CheckCircle2 size={17} aria-hidden="true" /> {area}</li>
                ))}
              </ul>
              <p>
                For grammar and rhetoric questions, Parley asks you to find the subject and verb, name the relationship
                between ideas, or explain why a shorter choice is clearer.
              </p>
            </article>
          </div>
          <p className="soft-note">
            ACT Reading and ACT Science are also in the catalog. Confirm current test sections, timing, and dates at{' '}
            <a href="https://www.act.org/" target="_blank" rel="noopener noreferrer" className="inline-link">
              act.org <ExternalLink size={13} aria-hidden="true" />
            </a>.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container split-section">
          <div className="split-copy">
            <SectionHead
              kicker="How to use it"
              title="Turn a missed ACT question into a repeatable move."
              lede="The goal is not to memorize one answer. It is to recognize the same rule or setup the next time it appears."
            />
            <div className="numbered-list">
              {[
                { n: '1', title: 'Start with the type, not the score.', text: 'Tell Parley which category gave you trouble, or share a missed question and ask what it is testing.' },
                { n: '2', title: 'Explain your first move.', text: 'Even “I would plug in numbers” is a plan. Parley responds to your reasoning instead of starting from scratch.' },
                { n: '3', title: 'Name the trap.', text: 'On English, ask why the tempting choice is wrong. On Math, ask what clue in the question points to your method.' },
                { n: '4', title: 'Try a similar one right away.', text: 'Use Practice to generate fresh problems on the same skill. Space a second set a few days later.' },
              ].map((item) => (
                <div className="numbered-item" key={item.n}>
                  <span className="numbered-dot">{item.n}</span>
                  <div>
                    <h3 className="h4">{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="inline-actions">
              <Link to="/app" className="btn btn-primary">Start an ACT session <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link to="/sat-tutor" className="text-link">Compare with SAT prep</Link>
            </div>
          </div>
          <div className="split-table">
            <div className="paper-card paper-card--yellow">
              <div className="paper-card-head">
                <span className="kicker">An English example</span>
                <span className="chip chip--coral">ACT English · conventions</span>
              </div>
              <div className="sample-turn">
                <p className="sample-student">
                  <strong>Prompt:</strong> “The lab group finished the experiment, they wrote up the results.”
                </p>
                <p className="sample-student"><strong>Student:</strong> I would change “they” to “they then.” That sounds better.</p>
                <p className="sample-tutor"><strong>Parley:</strong> Adding a word can make a sentence sound smoother, but look at what sits on each side of the comma. What kind of group of words is “the lab group finished the experiment”?</p>
                <p className="sample-tutor"><strong>Parley:</strong> And what kind is “they wrote up the results”? Once you name both, what punctuation or joining word could connect them?</p>
              </div>
              <p className="paper-card-foot">Illustration of the questioning style, not a live AI reply.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <SectionHead
            kicker="Inside ACT sessions"
            title="The tools you need to talk it through."
          />
          <div className="mini-feature-row">
            <div><span className="icon-tile accent-blue"><MessageCircleQuestion size={22} aria-hidden="true" /></span><h3 className="h4">One question at a time</h3><p>No seven-part explanation. One useful question, then your response.</p></div>
            <div><span className="icon-tile accent-yellow"><PenLine size={22} aria-hidden="true" /></span><h3 className="h4">Sketch the setup</h3><p>Diagrams, number lines, and annotated sentences on a whiteboard you can draw on too.</p></div>
            <div><span className="icon-tile accent-green"><FileText size={22} aria-hidden="true" /></span><h3 className="h4">Use your pages</h3><p>Upload a practice page or notes. Parley finds the relevant part without sending the whole file.</p></div>
            <div><span className="icon-tile accent-coral"><ListChecks size={22} aria-hidden="true" /></span><h3 className="h4">Practice that checks meaning</h3><p>Fresh problems, hint-first feedback, and an explanation once you get it right.</p></div>
          </div>
          <p className="soft-note">
            <Repeat size={16} aria-hidden="true" /> Short sessions on a few weak areas usually beat one long cram. End
            each session with a recap so you know what to revisit next.
          </p>
        </div>
      </section>

      <FaqList items={FAQ} title="Questions about ACT prep" kicker="ACT FAQ" />

      <SmallPrint>
        ACT is a trademark of ACT Education Corp. Parley is not affiliated with or endorsed by ACT Education Corp.
        Always confirm current test format, timing, and registration details with the official ACT website.
      </SmallPrint>

      <CtaBand
        title="Bring the question type that keeps tripping you up."
        text="Talk through one example, catch the trap, and try a fresh one. ACT prep is free, like every other subject."
        primaryLabel="Start ACT prep — free"
        secondaryTo="/subjects?category=Test%20Prep"
        secondaryLabel="See all test prep"
      />
    </>
  );
}
