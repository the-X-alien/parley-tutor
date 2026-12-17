import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Code,
  Heart,
  Lightbulb,
  LockKeyhole,
  Sparkles,
  X,
} from 'lucide-react';
import { PageDoodle } from '../../components/PageDoodle';
import { PageHero, SectionHead, CtaBand, FaqList } from '../../components/MarketingUI';
import { usePageMeta } from '../../hooks/usePageMeta';

const REPO_URL = 'https://github.com/the-X-alien/parley-tutor';

const FAQ = [
  {
    q: 'Who made Parley?',
    a: 'Parley was built by Dhiaan Dave, a 9th grader at Milpitas High School in California. It is an independent project, not a company.',
  },
  {
    q: 'Is Parley affiliated with Stanford or any tutoring company?',
    a: 'No. Parley has no Stanford partnership, no investors, and no affiliation with College Board, ACT, the IB Organization, or any other tutoring product or company.',
  },
  {
    q: 'Why is it called Parley?',
    a: 'A parley is a conversation between people working something out. That is what a good tutoring session feels like: talk, listen, ask, and try again.',
  },
  {
    q: 'Can I contribute or report a bug?',
    a: 'Yes. The source is public on GitHub. Open an issue with what you tried, what you expected, and what happened. Please do not include API keys or private uploads in an issue.',
  },
  {
    q: 'Will Parley always be free?',
    a: 'The plan is yes: every feature is free, with no paid tier. It runs in the browser on free hosting, and each student brings their own free AI key. There is no billing system to turn on.',
  },
];

export default function AboutPage() {
  usePageMeta(
    'About Parley — built by Dhiaan Dave in Milpitas, California',
    'Parley is an independent, free voice AI tutor built by Dhiaan Dave, a 9th grader at Milpitas High School. Learn why it exists and how it stays free.',
  );

  return (
    <>
      <PageHero
        tone="white"
        badge="About Parley"
        title={<>Built by a student who wanted the good stuff to be <span className="marker">free.</span></>}
        lede="Parley is an independent voice tutor made by Dhiaan Dave, a 9th grader at Milpitas High School in California. No investors, no subscriptions, no fine print."
        actions={
          <>
            <Link to="/app" className="btn btn-primary btn-lg">Open Parley <ArrowRight size={19} aria-hidden="true" /></Link>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg">
              <Code size={18} aria-hidden="true" /> View the source
            </a>
          </>
        }
        art={<PageDoodle kind="about" />}
      />

      <section className="section">
        <div className="container about-letter-grid">
          <aside className="about-facts">
            <span className="kicker">Quick facts</span>
            <dl>
              <div><dt>Builder</dt><dd>Dhiaan Dave</dd></div>
              <div><dt>School</dt><dd>Milpitas High School</dd></div>
              <div><dt>Grade</dt><dd>9th grade</dd></div>
              <div><dt>Home</dt><dd>Milpitas, California</dd></div>
              <div><dt>Price</dt><dd>$0, forever</dd></div>
              <div><dt>Backend</dt><dd>None — your browser does the work</dd></div>
              <div><dt>Source</dt><dd><a href={REPO_URL} target="_blank" rel="noopener noreferrer">GitHub <ExternalLink size={12} aria-hidden="true" /></a></dd></div>
            </dl>
          </aside>
          <div className="about-letter">
            <SectionHead
              kicker="A note from the builder"
              title="I wanted the good version to be free."
            />
            <p>
              Hi, I&apos;m Dhiaan. I&apos;m a 9th grader at Milpitas High School in California. I use AI to study, and I
              kept noticing the same gap. A general chatbot will happily hand over an answer, and then you close the
              tab having learned nothing. Real one-on-one tutoring does the opposite, but it costs more than most
              families can spend.
            </p>
            <p>
              I wanted to see what a serious AI tutor could look like if it were built around a simple rule: keep the
              thinking with the student. It should talk with you, draw the idea, ask one question at a time, use the
              pages you upload, and remember what happened last time. Then it should be free — not a three-session
              trial, not a paid tier, actually free.
            </p>
            <p>
              That is Parley. It is not a company with a sales team. It is a project with a simple deal: bring your own
              free AI key, and every feature is yours. No investors, no ads, no data selling, and no pretending to be
              something it is not.
            </p>
            <p>
              I&apos;m still learning, and so is the app. If something is confusing, wrong, or missing, open an issue on
              GitHub. If it helps you get unstuck on a problem tonight, that is the whole point.
            </p>
            <p className="about-signoff">— Dhiaan</p>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <SectionHead
            kicker="What I believe"
            title="Three ideas this app is built on."
          />
          <div className="info-grid">
            <article className="info-card">
              <span className="icon-tile accent-blue"><Lightbulb size={22} aria-hidden="true" /></span>
              <h3 className="h3">Understanding beats finishing.</h3>
              <p>
                A finished worksheet feels good for a minute. Being able to explain the idea and do the next problem
                alone feels good for a lot longer. Parley is optimized for the second thing.
              </p>
            </article>
            <article className="info-card">
              <span className="icon-tile accent-yellow"><LockKeyhole size={22} aria-hidden="true" /></span>
              <h3 className="h3">Students deserve straight answers.</h3>
              <p>
                No one reads a privacy policy written to hide the point. Parley&apos;s rule is simple: your data stays in
                your browser unless you send it to an AI provider, and we say exactly what is sent.
              </p>
            </article>
            <article className="info-card">
              <span className="icon-tile accent-coral"><Heart size={22} aria-hidden="true" /></span>
              <h3 className="h3">Free should mean free.</h3>
              <p>
                Not free with a countdown. Not free until the third session. Every subject, every feature, and every
                tool here is part of the same $0 plan.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split-section">
          <div className="split-copy">
            <SectionHead
              kicker="How it stays free"
              title="No server bill. No per-session cost. No catch hidden in the code."
            />
            <ul className="plain-checks">
              <li><CheckCircle2 size={19} aria-hidden="true" /> <span><strong>A static web app.</strong> The site is pre-built files on free hosting. There is no app server to rent or scale.</span></li>
              <li><CheckCircle2 size={19} aria-hidden="true" /> <span><strong>Your browser does the work.</strong> Sessions, profiles, PDF text, whiteboards, and practice live in localStorage and IndexedDB on your device.</span></li>
              <li><CheckCircle2 size={19} aria-hidden="true" /> <span><strong>You bring the free AI key.</strong> Requests go directly from your browser to Google Gemini or Groq with your key. No middleman bills you.</span></li>
              <li><CheckCircle2 size={19} aria-hidden="true" /> <span><strong>No growth tricks.</strong> No ads, sponsorships, affiliate links, or data selling. There is nothing to monetize.</span></li>
            </ul>
            <Link to="/pricing" className="text-link">See the full $0 plan <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="split-table">
            <div className="not-card">
              <div className="not-card-head">
                <span className="kicker">What Parley is not</span>
              </div>
              <ul>
                {[
                  'Not affiliated with Stanford University or any research lab.',
                  'Not affiliated with College Board, ACT, the IB Organization, or any other tutoring product.',
                  'Not a company with investors, employees, or a sales team.',
                  'Not an ad network, and not a data broker.',
                  'Not a therapist, a crisis service, or a replacement for a teacher or guardian.',
                  'Not built on invented testimonials, school lists, or session counts.',
                ].map((item) => (
                  <li key={item}><span className="no-claim-icon"><X size={14} strokeWidth={3} aria-hidden="true" /></span>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container under-hood">
          <div>
            <SectionHead
              kicker="Under the hood"
              title="Open source, readable, and small enough to learn from."
              lede="Parley is a plain React and TypeScript app. The source is public, so students, teachers, and developers can see exactly how it works."
            />
            <div className="under-hood-tags">
              <span>React + TypeScript</span><span>Vite</span><span>Web Speech API</span><span>Canvas whiteboard</span>
              <span>pdf.js</span><span>KaTeX</span><span>IndexedDB</span><span>Gemini API</span><span>Groq API</span>
            </div>
            <div className="inline-actions">
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <Code size={18} aria-hidden="true" /> Read the code
              </a>
              <a href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                Report a problem <ExternalLink size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="under-hood-visual">
            <div className="doodle-card">
              <div className="doodle-top">
                <span className="doodle-label"><BookOpen size={16} aria-hidden="true" /> The stack</span>
                <span className="doodle-pill">No server</span>
              </div>
              <div className="doodle-plan">
                <div><span>Interface</span><strong>React + TypeScript</strong></div>
                <div><span>Memory</span><strong>Browser storage</strong></div>
                <div><span>Voice</span><strong>Web Speech API</strong></div>
                <div><span>AI</span><strong>Direct to Gemini or Groq</strong></div>
                <div><span>Cost to students</span><strong>$0</strong></div>
              </div>
              <div className="doodle-callout"><Sparkles size={18} aria-hidden="true" /> Built to be understood, not just used.</div>
            </div>
          </div>
        </div>
      </section>

      <FaqList items={FAQ} title="Questions about the project" kicker="About FAQ" />

      <CtaBand
        title="The best way to judge it is to use it."
        text="Bring a free key and one real question. If it helps you get unstuck, tell a friend. If something breaks, tell me on GitHub."
        primaryLabel="Open Parley — free"
        secondaryTo="/pricing"
        secondaryLabel="See the $0 plan"
      />
    </>
  );
}
