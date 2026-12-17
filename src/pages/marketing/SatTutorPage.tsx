import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  MessageCircleQuestion,
  Repeat,
  Target,
} from 'lucide-react';
import { PageDoodle } from '../../components/PageDoodle';
import { PageHero, SectionHead, CtaBand, FaqList, SmallPrint } from '../../components/MarketingUI';
import { usePageMeta } from '../../hooks/usePageMeta';

const FAQ = [
  {
    q: 'Does Parley replace official SAT practice tests?',
    a: 'No. Full-length, timed practice tests belong in College Board’s official tools, such as Bluebook. Parley is for the review loop around them: talking through missed questions, finding the step where your reasoning slipped, and trying a similar question.',
  },
  {
    q: 'Does Parley cover both SAT Math and Reading & Writing?',
    a: 'Yes. There are entries for SAT Math, SAT Reading & Writing, PSAT Math, and PSAT Reading & Writing. Choose the section you want to work on.',
  },
  {
    q: 'Will it just give me the answer to a question?',
    a: 'No. Parley asks how you would start, where a step came from, or what the question is really testing. It keeps the final choice yours, which is the skill you need on test day.',
  },
  {
    q: 'Can I upload a practice test or my notes?',
    a: 'Yes, if you have the right to use the file. Upload a PDF or a photo. For large PDFs, Parley finds the pages relevant to your question in your browser and sends only those excerpts to the AI.',
  },
  {
    q: 'Can I use voice while working through a reading question?',
    a: 'Yes. Reading and writing reasoning is often easier to explain out loud. Talk through why one choice is stronger than another, and Parley will ask what evidence in the passage supports it.',
  },
  {
    q: 'How long before test day should I start?',
    a: 'It depends on your starting point. A common pattern is short, regular sessions on your weakest question types, with an official practice test every few weeks. Parley can help you make a plan from your test date and the misses you bring.',
  },
  {
    q: 'Is the SAT tutor free?',
    a: 'Yes. SAT and PSAT prep are free, along with every other subject and feature. Bring your own free Gemini or Groq API key.',
  },
];

const DOMAINS = [
  {
    title: 'SAT Math',
    icon: <Calculator size={22} aria-hidden="true" />,
    areas: ['Algebra', 'Advanced Math', 'Problem-Solving & Data Analysis', 'Geometry & Trigonometry'],
    note: 'Bring a missed problem or a topic you want to rebuild. Parley asks for your first step and sketches the setup on the whiteboard.',
  },
  {
    title: 'SAT Reading & Writing',
    icon: <BookOpen size={22} aria-hidden="true" />,
    areas: ['Information & Ideas', 'Craft & Structure', 'Expression of Ideas', 'Standard English Conventions'],
    note: 'Talk through evidence, vocabulary in context, transitions, and grammar. Parley asks you to point to the words that prove your choice.',
  },
];

export default function SatTutorPage() {
  usePageMeta(
    'Free AI SAT tutor for Math and Reading & Writing — Parley',
    'SAT prep that asks why. Practice Math and Reading & Writing with a Socratic voice tutor, a whiteboard, and fresh questions. Free for students.',
  );

  return (
    <>
      <PageHero
        tone="white"
        badge="SAT prep · Math + Reading & Writing"
        title={<>SAT prep that asks <span className="marker">why.</span></>}
        lede="Bring a question you missed. Parley helps you find the step where the reasoning slipped, then gives you a fresh one to try. No score promises — just better practice."
        actions={
          <>
            <Link to="/app?subject=SAT%20Math" className="btn btn-primary btn-lg">Start SAT prep — free <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link to="/app?subject=SAT%20Reading%20%26%20Writing" className="btn btn-secondary btn-lg">Reading &amp; Writing</Link>
          </>
        }
        art={<PageDoodle kind="sat" />}
      />

      <section className="section">
        <div className="container">
          <SectionHead
            kicker="Built around the digital SAT"
            title="The same four domains, one question at a time."
            lede="SAT Math and Reading & Writing each have four content areas. Choose a section, bring a question from your practice, and Parley keeps the conversation on that skill."
          />
          <div className="domain-grid">
            {DOMAINS.map((domain) => (
              <article className="domain-card" key={domain.title}>
                <div className="domain-head">
                  <span className="icon-tile accent-blue">{domain.icon}</span>
                  <h3 className="h3">{domain.title}</h3>
                </div>
                <ul className="domain-areas">
                  {domain.areas.map((area) => (
                    <li key={area}><CheckCircle2 size={17} aria-hidden="true" /> {area}</li>
                  ))}
                </ul>
                <p>{domain.note}</p>
              </article>
            ))}
          </div>
          <p className="soft-note">
            Domain names follow College Board’s published digital SAT structure. Always check{' '}
            <a href="https://satsuite.collegeboard.org/digital" target="_blank" rel="noopener noreferrer" className="inline-link">
              College Board’s official digital SAT page <ExternalLink size={13} aria-hidden="true" />
            </a>{' '}
            for current test details and dates.
          </p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <SectionHead
            kicker="A study loop that works"
            title="From a missed question to a fixed idea."
            lede="The best SAT prep is not doing more random questions. It is finding out why you missed a question type, practicing that type, and checking again later."
          />
          <div className="plan-grid">
            <article className="plan-card">
              <span className="plan-icon"><ClipboardCheck size={23} aria-hidden="true" /></span>
              <span className="plan-step">Step 1</span>
              <h3 className="h3">Take an official practice test.</h3>
              <p>
                Use College Board’s official practice tools, like Bluebook. A real, timed test shows you where the points
                are actually going.
              </p>
            </article>
            <article className="plan-card">
              <span className="plan-icon"><Target size={23} aria-hidden="true" /></span>
              <span className="plan-step">Step 2</span>
              <h3 className="h3">Sort every miss by cause.</h3>
              <p>
                Was it a missing concept, a careless step, or running out of time? Those need different fixes. Parley
                can help you tell them apart.
              </p>
            </article>
            <article className="plan-card plan-card--blue">
              <span className="plan-icon"><MessageCircleQuestion size={23} aria-hidden="true" /></span>
              <span className="plan-step">Step 3</span>
              <h3 className="h3">Talk through the top two or three types.</h3>
              <p>
                Explain a missed question out loud. Parley finds the break in the reasoning and gives you a similar
                problem to try while the idea is fresh.
              </p>
            </article>
            <article className="plan-card">
              <span className="plan-icon"><Repeat size={23} aria-hidden="true" /></span>
              <span className="plan-step">Step 4</span>
              <h3 className="h3">Retest every two to three weeks.</h3>
              <p>
                Take another official practice test. Compare the types you miss, not only the total score. Move on when
                a weak spot drops off your list.
              </p>
            </article>
          </div>
          <p className="soft-note">
            <FileText size={16} aria-hidden="true" /> Parley helps most with steps 2–4. It does not proctor a
            full-length test, predict a score, or guarantee a score increase. Use official College Board practice to
            measure progress.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container split-section">
          <div className="split-copy">
            <SectionHead
              kicker="Where Parley fits"
              title="An answer key says what. A tutor asks why."
              lede="When a practice test says “question 14 is wrong,” it cannot tell you whether you misread the question, used the wrong formula, or did not know the concept."
            />
            <p>
              Parley asks you to walk through the question in your own words. It listens for the first step that bends
              and asks about that step — not the whole problem at once. Then it gives you a similar question so you can
              feel the idea click.
            </p>
            <p>
              For Reading & Writing, that means naming the evidence, explaining why a tempting choice is a trap, and
              checking how a sentence fits together. For Math, it means noticing what the question is asking before
              reaching for a formula.
            </p>
            <div className="inline-actions">
              <Link to="/app?subject=SAT%20Math" className="btn btn-primary">Practice SAT Math <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link to="/act-tutor" className="text-link">Also prepping for the ACT?</Link>
            </div>
          </div>
          <div className="split-table">
            <div className="paper-card">
              <div className="paper-card-head">
                <span className="kicker">A sample Socratic turn</span>
                <span className="chip chip--blue">SAT Math · Algebra</span>
              </div>
              <div className="sample-turn">
                <p className="sample-student"><strong>Student:</strong> I got 2x + 5 = 17, so x = 6.</p>
                <p className="sample-tutor"><strong>Parley:</strong> You used the right idea when you subtracted 5. Check that step on both sides — what does 17 − 5 equal?</p>
                <p className="sample-student"><strong>Student:</strong> Oh, 12. So 2x = 12, which makes x = 6? Wait, no, x = 6 actually works!</p>
                <p className="sample-tutor"><strong>Parley:</strong> Check it by substituting 6 back in: what is 2(6) + 5? If that equals 17, your original answer was right — which step made you doubt it?</p>
              </div>
              <p className="paper-card-foot">Illustration of the questioning style, not a live AI reply.</p>
            </div>
          </div>
        </div>
      </section>

      <FaqList items={FAQ} title="Questions about SAT prep" kicker="SAT FAQ" />

      <SmallPrint>
        SAT, PSAT, and AP are trademarks registered by the College Board. Parley is not affiliated with or endorsed by
        the College Board. Bluebook is College Board’s digital testing app; Parley does not include or replace it.
      </SmallPrint>

      <CtaBand
        title="Bring one missed question."
        text="Talk it through, try a fresh one, and keep the recap. SAT prep is free, like every other subject."
        primaryLabel="Start SAT prep — free"
        secondaryTo="/subjects?category=Test%20Prep"
        secondaryLabel="See all test prep"
      />
    </>
  );
}
