import { Link } from 'react-router-dom';
import { ArrowRight, AudioLines, FileText, ListChecks, PenLine, ShieldCheck, Users } from 'lucide-react';
import { CtaBand, FaqList } from '../components/MarketingUI';
import { SUBJECT_COUNT } from '../data/subjects';
import { usePageMeta } from '../hooks/usePageMeta';

const HOME_FAQ = [
  {
    q: 'What is Parley?',
    a: 'Parley is a free voice and text tutor for middle and high school students. You talk or type through a problem, and Parley answers with one guiding question at a time while sketching helpful steps on a shared whiteboard. It covers 177 subjects, from pre-algebra through AP, IB, world languages, and SAT/ACT prep.',
  },
  {
    q: 'Is it really free?',
    a: 'Yes. Every feature is free, with no paywall, subscription, trial clock, or billing page. Parley has no server costs because it runs in your browser. You bring a free API key from Google AI Studio (and optionally Groq). Those providers have free tiers with limits, and their terms apply.',
  },
  {
    q: 'Why do I need my own AI key?',
    a: 'A key is what lets your browser talk straight to the AI provider. Parley does not run a paid server in the middle. You can get a free Gemini key from Google AI Studio in about a minute. The key stays in this browser and is sent only to the provider you choose when Parley asks for a reply.',
  },
  {
    q: 'Is Parley just a chatbot with a new name?',
    a: 'The AI model underneath can answer questions, but Parley wraps it in a different job. A strict Socratic prompt tells it never to hand over the final answer, ask one guiding question at a time, adapt to your grade level, use your uploaded materials, and draw on the whiteboard. The app adds voice controls, session history, practice, and a guardian view.',
  },
  {
    q: 'Will it do my homework for me?',
    a: 'No. Parley is built to keep the thinking with you. It will not give a final answer or a complete worked solution, and it will not help with a live test or quiz. It gives hints in small steps and asks you to explain the idea back.',
  },
  {
    q: 'What can I upload?',
    a: 'PDFs and images. PDF text is pulled out inside your browser, split into passages, and searched so only the most relevant pages go to the model. That means big textbooks work without sending the whole book on every question. Images are sent to the AI provider for vision when your selected model supports it.',
  },
  {
    q: 'Does it remember my sessions?',
    a: 'Sessions are saved in this browser, not on a Parley server. You can reopen the recap, whiteboard, uploads, practice results, and transcript from History. Recent recaps are also shared with the tutor so the next session can pick up where you left off.',
  },
  {
    q: 'Can a parent or guardian see my progress?',
    a: 'Yes. Create a guardian profile on the same browser. The guardian view shows session recaps, subjects worked on, practice accuracy, skills that need another look, and a plain-language summary you can copy or print. It is a local view, not an email service.',
  },
];

const SUBJECT_CLOUD = [
  'Algebra 2',
  'AP Biology',
  'Spanish 2',
  'SAT Math',
  'World History',
  'Python',
  'IB Physics SL',
  'Geometry',
  'Music Theory',
  'Personal Finance',
];

const FEATURES = [
  {
    tone: 'sky',
    title: 'Learn out loud',
    text: 'Ask questions out loud, hear explanations in a calm voice, and interrupt whenever you need to. Or switch to typing when you would rather not speak.',
    linkTo: '/voice-ai-tutor',
    linkLabel: 'voice AI tutor',
    art: (
      <img className="hm-feature-img" src="/images/collage-listening.webp" alt="" />
    ),
  },
  {
    tone: 'lavender',
    title: 'An interactive whiteboard',
    text: 'Parley sketches each step as it explains — lines, labels, shapes, and diagrams. Pick up a pen and add your own work. Every session saves a snapshot.',
    linkTo: '/ai-tutor',
    linkLabel: 'AI tutor',
    art: <img className="hm-feature-img" src="/images/collage-tutor.webp" alt="" />,
  },
  {
    tone: 'ambrosia',
    title: 'Practice built for you',
    text: 'Four fresh problems from the conversation, easiest first. A wrong answer gets a nudge, not the key. A right answer gets a short explanation of why it works.',
    linkTo: '/math-tutor',
    linkLabel: 'math tutor',
    art: <img className="hm-feature-img" src="/images/collage-student.webp" alt="" />,
  },
  {
    tone: 'leaf',
    title: `${SUBJECT_COUNT} subjects and counting`,
    text: 'Math, science, English, history, world languages, test prep, arts, computer science, life skills, and IB or international courses. One patient tutor for all of them.',
    linkTo: '/subjects',
    linkLabel: 'full subject list',
    art: (
      <div className="hm-subject-cloud" aria-hidden="true">
        {SUBJECT_CLOUD.map((name) => (
          <span key={name}>{name}</span>
        ))}
        <span className="hm-subject-more">+{SUBJECT_COUNT - SUBJECT_CLOUD.length} more</span>
      </div>
    ),
  },
  {
    tone: 'sun',
    title: 'Upload your own materials',
    text: 'PDFs are read in your browser, split into passages, and searched for the pages that matter. Photos of a worksheet go to the model for vision.',
    linkTo: '/ai-tutor',
    linkLabel: 'how uploads work',
    art: (
      <div className="hm-pdf-art" aria-hidden="true">
        <span className="hm-pdf"><strong>Ch. 7</strong><i /><i /><i /></span>
        <span className="hm-pdf hm-pdf--back"><strong>p. 214</strong><i /><i /><i /></span>
        <span className="hm-pdf-tag">Top pages found</span>
      </div>
    ),
  },
  {
    tone: 'olive',
    title: 'A guardian view, without hovering',
    text: 'A local guardian profile on the same browser shows recaps, subjects, practice accuracy, skills to revisit, and any safety check-in — in plain language.',
    linkTo: '/sign-in',
    linkLabel: 'local profiles',
    art: <img className="hm-feature-img" src="/images/collage-family.webp" alt="" />,
  },
];

export default function Home() {
  usePageMeta(
    'Parley — a free voice tutor that asks the next question',
    'Parley is a free voice AI tutor for grades 6–12. It asks guiding questions, draws on a shared whiteboard, reads your PDFs, and never just hands over the answer.',
  );

  return (
    <>
      <section className="hm-hero">
        <div className="hm-hero-inner">
          <h1 className="hm-hero-title">
            Say it out loud.
            <br />
            Work it out.
          </h1>
          <p className="hm-hero-sub">A free voice AI tutor for any subject, on your schedule.</p>
          <div className="hm-hero-actions">
            <Link to="/app" className="btn btn-primary btn-lg">Try it for free</Link>
          </div>
          <dl className="hm-hero-stats">
            <div>
              <dt>{SUBJECT_COUNT}</dt>
              <dd>subjects, pre-algebra to IB</dd>
            </div>
            <div>
              <dt>$0</dt>
              <dd>every feature, no card</dd>
            </div>
            <div>
              <dt>0</dt>
              <dd>servers holding your data</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="hm-intro">
        <div className="container hm-intro-copy">
          <span className="kicker">A tutor for every question</span>
          <h2 className="h2">Meet Parley.</h2>
          <p>
            Parley is a voice AI tutor built for middle and high school students — and open to anyone who wants to
            learn. It listens to how you think, asks one guiding question at a time, and sketches on a shared
            whiteboard while you work it out together.
          </p>
        </div>
        <div className="hm-panorama">
          <img src="/images/footer-meadow.webp" alt="" aria-hidden="true" />
          <div className="hm-panorama-lines">
            <p className="hm-panorama-big">
              Answers are easy to find.
              <br />
              Understanding takes a guide.
            </p>
            <p className="hm-panorama-small">
              In the age of instant answers, the rare thing is a tutor that waits for your thinking — and asks the next
              question.
            </p>
          </div>
        </div>
      </section>

      <section className="hm-split hm-split--white">
        <div className="container hm-split-grid">
          <div className="hm-split-art">
            <img src="/images/collage-listening.webp" alt="" />
          </div>
          <div className="hm-split-copy">
            <span className="kicker">A tutor that listens</span>
            <h2 className="h2">Parley does not just spit out answers.</h2>
            <p>
              It is a voice AI tutor for middle and high school students, and open to anyone who wants to learn. Say
              what is confusing, and Parley asks about your thinking before it explains. Interrupt anytime, or type
              instead.
            </p>
            <Link to="/ai-tutor" className="btn btn-primary">More features</Link>
          </div>
        </div>
      </section>

      <section className="hm-split hm-split--dark">
        <div className="container hm-split-grid hm-split-grid--reverse">
          <div className="hm-split-copy">
            <span className="kicker">Questions before answers</span>
            <h2 className="h2">Parley isn&apos;t a cheatbot.</h2>
            <p>
              A regular chatbot hands over the answer, and the learning stops there. Parley never feeds you the final
              answer. It asks the next question, gives the smallest useful hint, and keeps the thinking yours.
            </p>
            <Link to="/research" className="hm-link-light">
              Learn about our Socratic style <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="hm-split-art hm-split-art--card">
            <img src="/images/collage-student.webp" alt="" />
          </div>
        </div>
      </section>

      <section className="hm-split hm-split--olive">
        <div className="container hm-split-grid">
          <div className="hm-split-art hm-split-art--card">
            <img src="/images/collage-family.webp" alt="" />
          </div>
          <div className="hm-split-copy">
            <span className="kicker">Built around how people learn</span>
            <h2 className="h2">Parley is built to teach.</h2>
            <p>
              Every reply follows a strict teaching loop: ask what you notice, listen to your reasoning, offer a small
              hint, and ask you to explain the idea back. It adapts to your grade, your course, and the pages you
              upload.
            </p>
            <Link to="/research" className="btn btn-primary">Read our research</Link>
          </div>
        </div>
      </section>

      <section className="hm-features">
        <div className="container">
          <div className="hm-features-head">
            <span className="kicker">Features</span>
            <h2 className="h2">Every tool a good tutor would use.</h2>
            <p>
              Talk things through, work side by side, and come back next time to a tutor that knows where you left off.
            </p>
          </div>
          <div className="hm-feature-grid">
            {FEATURES.map((feature) => (
              <article className={`hm-feature-card hm-feature-card--${feature.tone}`} key={feature.title}>
                <div className="hm-feature-art">{feature.art}</div>
                <div className="hm-feature-copy">
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                  <Link to={feature.linkTo} className="hm-inline-link">
                    {feature.linkLabel}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-audience">
        <div className="container">
          <span className="kicker">Who Parley is for</span>

          <div className="hm-aud">
            <h2 className="hm-aud-title">
              <span className="hm-aud-hl">Students</span>
            </h2>
            <div className="hm-aud-grid">
              <div className="hm-aud-art">
                <img src="/images/collage-student.webp" alt="" />
              </div>
              <ul className="hm-aud-list">
                <li>
                  <span className="hm-aud-icon" aria-hidden="true"><AudioLines size={19} /></span>
                  <div>
                    <strong>Voice or typed sessions</strong>
                    <p>Talk it out, interrupt anytime, or type when you would rather not speak.</p>
                  </div>
                </li>
                <li>
                  <span className="hm-aud-icon" aria-hidden="true"><ListChecks size={19} /></span>
                  <div>
                    <strong>Practice after every session</strong>
                    <p>Four fresh problems from what you just worked on, with hints before answers.</p>
                  </div>
                </li>
                <li>
                  <span className="hm-aud-icon" aria-hidden="true"><PenLine size={19} /></span>
                  <div>
                    <strong>Recaps you can use</strong>
                    <p>What you covered, what clicked, and what to try next — saved with the board and uploads.</p>
                  </div>
                </li>
              </ul>
            </div>
            <Link to="/app" className="hm-arrow-link">
              Try Parley free <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <div className="hm-aud">
            <h2 className="hm-aud-title">
              <span className="hm-aud-hl hm-aud-hl--sky">Parents and guardians</span>
            </h2>
            <div className="hm-aud-grid hm-aud-grid--reverse">
              <ul className="hm-aud-list">
                <li>
                  <span className="hm-aud-icon" aria-hidden="true"><Users size={19} /></span>
                  <div>
                    <strong>A local guardian view</strong>
                    <p>Recaps, subjects, practice accuracy, and skills to revisit — in plain language.</p>
                  </div>
                </li>
                <li>
                  <span className="hm-aud-icon" aria-hidden="true"><ShieldCheck size={19} /></span>
                  <div>
                    <strong>Safety check-ins</strong>
                    <p>If a lesson pauses for a safety check-in, you can see it in the guardian view.</p>
                  </div>
                </li>
                <li>
                  <span className="hm-aud-icon" aria-hidden="true"><FileText size={19} /></span>
                  <div>
                    <strong>No account, no cloud</strong>
                    <p>Profiles and sessions stay in this browser. Parley has no server that sees them.</p>
                  </div>
                </li>
              </ul>
              <div className="hm-aud-art">
                <img src="/images/collage-family.webp" alt="" />
              </div>
            </div>
            <Link to="/safety" className="hm-arrow-link">
              How Parley keeps learners safe <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="hm-frame-section">
        <div className="container hm-frame-wrap">
          <div className="hm-frame">
            <span className="hm-frame-mark" aria-hidden="true">“</span>
            <blockquote>
              I wanted the kind of tutor families pay for to be free and open to anyone. That is the whole reason
              Parley exists.
            </blockquote>
            <p className="hm-frame-name">
              Dhiaan Dave <span>builder of Parley, 9th grade</span>
            </p>
          </div>
          <Link to="/about" className="hm-arrow-link hm-frame-link">
            Read the story behind Parley <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <FaqList items={HOME_FAQ} title="FAQ" kicker="" />

      <CtaBand
        title="Bring the question. Leave with the idea."
        text="For homework, or anything you have been meaning to understand, Parley meets you where you are. Bring tonight's question and work it out together."
        primaryLabel="Try Parley today"
        secondaryTo="/pricing"
        secondaryLabel="See the $0 plan"
      />

      <section className="hm-notebook">
        <div className="container">
          <div className="hm-notebook-head">
            <span className="kicker">Keep reading</span>
            <h2 className="h2">From the tutor&apos;s desk</h2>
            <p>Short reads on how Parley teaches, what it stores, and how to get the most from a session.</p>
          </div>
          <div className="hm-note-grid">
            <Link to="/ai-tutor" className="hm-note-card hm-note-card--sky">
              <div className="hm-note-img">
                <img src="/images/collage-listening.webp" alt="" />
              </div>
              <span className="kicker">Guide</span>
              <h3>The AI tutor that asks before it tells</h3>
            </Link>
            <Link to="/research" className="hm-note-card hm-note-card--sun">
              <div className="hm-note-img">
                <img src="/images/collage-student.webp" alt="" />
              </div>
              <span className="kicker">Research</span>
              <h3>Why a hint beats the answer</h3>
            </Link>
            <Link to="/safety" className="hm-note-card hm-note-card--leaf">
              <div className="hm-note-img">
                <img src="/images/collage-family.webp" alt="" />
              </div>
              <span className="kicker">Safety</span>
              <h3>What stays in your browser, and what never leaves it</h3>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
