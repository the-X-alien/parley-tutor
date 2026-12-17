import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  AudioLines,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  FileText,
  History,
  Layers,
  Lightbulb,
  ListChecks,
  LockKeyhole,
  MessageCircleQuestion,
  PenLine,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { HeroBoard } from '../components/HeroBoard';
import { LogoMark } from '../components/Logo';
import { CompareTable, CtaBand, FaqList, SectionHead } from '../components/MarketingUI';
import {
  SUBJECTS,
  SUBJECTS_BY_CATEGORY,
  SUBJECT_CATEGORIES,
  SUBJECT_COUNT,
} from '../data/subjects';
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

const BENTO_SUBJECTS = [
  'Algebra 2',
  'AP Biology',
  'Spanish 2',
  'SAT Math',
  'World History',
  'Python',
  'IB Physics SL',
  'Geometry',
];

export default function Home() {
  usePageMeta(
    'Parley — a free voice tutor that asks the next question',
    'Parley is a free voice AI tutor for grades 6–12. It asks guiding questions, draws on a shared whiteboard, reads your PDFs, and never just hands over the answer.',
  );
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/subjects?q=${encodeURIComponent(trimmed)}` : '/subjects');
  };

  return (
    <>
      <section className="hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="tag-pill">
              <span className="tag-dot" aria-hidden="true" /> Free voice tutor · Grades 6–12
            </span>
            <h1 className="hero-title">
              Say it out loud.
              <br />
              <span className="marker">Work it out.</span>
            </h1>
            <p className="hero-lede">
              Parley is a voice tutor that listens, asks the next question, and draws beside you on a shared
              whiteboard. It never just hands over the answer.
            </p>
            <div className="hero-actions">
              <Link to="/app" className="btn btn-primary btn-lg">
                Start a free session <ArrowRight size={19} aria-hidden="true" />
              </Link>
              <Link to="/ai-tutor" className="btn btn-secondary btn-lg">
                See how it works
              </Link>
            </div>
            <ul className="hero-points">
              <li><CheckCircle2 size={18} aria-hidden="true" /> Free forever. No card, no trial clock.</li>
              <li><CheckCircle2 size={18} aria-hidden="true" /> {SUBJECT_COUNT} subjects, from pre-algebra to AP and IB.</li>
              <li><CheckCircle2 size={18} aria-hidden="true" /> Your key and your sessions stay in your browser.</li>
            </ul>
          </div>
          <div className="hero-art">
            <HeroBoard />
          </div>
        </div>

        <div className="container">
          <div className="fact-strip" aria-label="What Parley includes">
            <div className="fact">
              <span className="fact-icon"><AudioLines size={20} aria-hidden="true" /></span>
              <div><strong>Voice first</strong><span>Talk, interrupt, or type instead.</span></div>
            </div>
            <div className="fact">
              <span className="fact-icon fact-icon--yellow"><PenLine size={20} aria-hidden="true" /></span>
              <div><strong>A board you share</strong><span>Steps and sketches, drawn as you talk.</span></div>
            </div>
            <div className="fact">
              <span className="fact-icon fact-icon--green"><FileText size={20} aria-hidden="true" /></span>
              <div><strong>Your own materials</strong><span>PDFs and photos, right in the lesson.</span></div>
            </div>
            <div className="fact">
              <span className="fact-icon fact-icon--coral"><BadgeCheck size={20} aria-hidden="true" /></span>
              <div><strong>$0. Every feature.</strong><span>No paywall hiding in the next tab.</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-white" id="how">
        <div className="container">
          <SectionHead
            kicker="How it works"
            title="Three steps. Then it's just you and the problem."
            lede="No sales call, no trial countdown, no waiting for a weekly slot. Set up once and start whenever homework happens."
          />
          <div className="how-grid">
            <article className="step-card">
              <div className="step-top">
                <span className="step-num">1</span>
                <span className="step-time">About a minute</span>
              </div>
              <h3 className="h3">Bring a free key.</h3>
              <p>
                Get a free Gemini key from Google AI Studio and paste it into Parley. It stays in this browser. Add
                a Groq key too if you want a backup.
              </p>
              <div className="step-chips">
                <span>Google AI Studio</span>
                <span>Optional Groq</span>
              </div>
            </article>
            <article className="step-card step-card--blue">
              <div className="step-top">
                <span className="step-num">2</span>
                <span className="step-time">Talk or type</span>
              </div>
              <h3 className="h3">Say what&apos;s confusing.</h3>
              <p>
                Hold the mic or go hands-free. Share a problem, a photo, or the chapter PDF. If Parley is mid-sentence,
                cut in — it stops and listens.
              </p>
              <div className="step-chips">
                <span>Interrupt anytime</span>
                <span>PDF + photos</span>
              </div>
            </article>
            <article className="step-card">
              <div className="step-top">
                <span className="step-num">3</span>
                <span className="step-time">Work side by side</span>
              </div>
              <h3 className="h3">Work it out together.</h3>
              <p>
                Parley asks one question at a time and sketches the idea on the board. You draw too. Then save the
                recap, try fresh practice, and come back later.
              </p>
              <div className="step-chips">
                <span>One question at a time</span>
                <span>Recap saved</span>
              </div>
            </article>
          </div>
          <p className="how-note">
            <LockKeyhole size={16} aria-hidden="true" />
            No demo bot pretending to be a tutor. Parley only replies after a real AI key is connected.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container split-section">
          <div className="split-copy">
            <SectionHead
              kicker="Questions before answers"
              title="A tutor that asks, not tells."
              lede="It is easy to find an answer. Learning starts when you can explain why it works — and do it again on your own."
            />
            <p>
              Parley is built around one habit: keep the next step with the student. When you get stuck, it gives the
              smallest hint that keeps you moving. When you make a mistake, it asks about the idea underneath.
            </p>
            <ul className="plain-checks">
              <li><Lightbulb size={19} aria-hidden="true" /> It waits for your thinking instead of filling the silence.</li>
              <li><MessageCircleQuestion size={19} aria-hidden="true" /> It asks one guiding question at a time.</li>
              <li><Layers size={19} aria-hidden="true" /> It traces a wrong step back to the idea that needs work.</li>
              <li><PenLine size={19} aria-hidden="true" /> It draws the picture, then asks you to explain it back.</li>
            </ul>
            <Link to="/research" className="text-link">
              Read the honest teaching approach <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="split-table">
            <CompareTable
              caption="How a general chatbot compares with Parley"
              leftLabel="A plain chatbot"
              rightLabel="Parley"
              rows={[
                { label: 'Its goal', left: 'Finish the response.', right: 'Help you finish the thinking.' },
                { label: '“Just give me the answer.”', left: 'Often hands it over.', right: 'Asks a smaller question instead.' },
                { label: 'When you slip', left: 'Corrects the step.', right: 'Helps you notice the idea behind it.' },
                { label: 'When you drift', left: 'Follows wherever you go.', right: 'Gently brings you back to the lesson.' },
                { label: 'Afterward', left: 'The chat scrolls away.', right: 'Recap, board, and practice are saved for you.' },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <SectionHead
            kicker="Inside a session"
            title="Everything a great tutor brings to the table."
            lede="Talk it through, sketch it out, bring your textbook, and leave with notes you can actually use."
          />
          <div className="bento-grid">
            <article className="bento-card bento-voice">
              <div className="bento-copy">
                <span className="icon-tile accent-blue"><AudioLines size={22} aria-hidden="true" /></span>
                <h3 className="h3">Talk it through, out loud.</h3>
                <p>
                  Hold to talk, or turn on hands-free and speak naturally. Parley reads its reply aloud. Start talking
                  while it speaks and it stops immediately.
                </p>
                <Link to="/voice-ai-tutor" className="text-link">Explore the voice tutor <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
              <div className="bento-visual voice-visual" aria-hidden="true">
                <div className="voice-visual-bubble">
                  <span className="voice-visual-label"><span className="live-dot" /> Listening</span>
                  <span className="voice-wave voice-wave--lg"><i /><i /><i /><i /><i /><i /><i /></span>
                </div>
                <div className="voice-visual-chips">
                  <span>Push-to-talk</span><span>Hands-free</span><span>Typed fallback</span>
                </div>
              </div>
            </article>

            <article className="bento-card bento-board">
              <div className="bento-copy">
                <span className="icon-tile accent-yellow"><PenLine size={22} aria-hidden="true" /></span>
                <h3 className="h3">A whiteboard you both draw on.</h3>
                <p>
                  Parley draws lines, curves, labels, shapes, and diagrams in steps while it explains. Pick up a pen
                  and add your own work. Every session saves a snapshot.
                </p>
              </div>
              <div className="bento-board-visual" aria-hidden="true">
                <svg viewBox="0 0 420 190">
                  <rect x="1" y="1" width="418" height="188" rx="16" fill="#FCFCF7" stroke="#DDE4F2" />
                  <text x="26" y="42" fontFamily="Bricolage Grotesque, sans-serif" fontWeight="700" fontSize="22" fill="#14213D">y = 2x + 1</text>
                  <path d="M26 150 L384 150" stroke="#B9C6E4" strokeWidth="2" />
                  <path d="M70 30 L384 150" stroke="#2B4DF7" strokeWidth="4" strokeLinecap="round" />
                  <circle cx="200" cy="110" r="6" fill="#D94132" />
                  <path d="M200 110 L200 150" stroke="#D94132" strokeWidth="2.5" strokeDasharray="5 5" />
                  <path d="M200 150 L240 150" stroke="#D94132" strokeWidth="2.5" strokeDasharray="5 5" />
                  <text x="256" y="76" fontFamily="Atkinson Hyperlegible, sans-serif" fontWeight="700" fontSize="17" fill="#0E8A5F">slope = 2</text>
                  <path d="M300 138 Q 330 138 346 104" fill="none" stroke="#0E8A5F" strokeWidth="3" strokeLinecap="round" />
                  <path d="M338 108 L347 102 L349 113" fill="none" stroke="#0E8A5F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </article>

            <article className="bento-card bento-materials">
              <span className="icon-tile accent-green"><FileText size={22} aria-hidden="true" /></span>
              <h3 className="h3">Upload the heavy textbook.</h3>
              <p>
                PDFs are read in your browser, split into passages, and searched for the pages that matter. Photos of a
                worksheet go to the model for vision.
              </p>
              <div className="mini-pdf-stack" aria-hidden="true">
                <span className="mini-pdf"><strong>Ch. 7</strong><i /><i /><i /></span>
                <span className="mini-pdf mini-pdf--blue"><strong>p. 214</strong><i /><i /><i /></span>
                <span className="mini-pdf-tag">Top pages found</span>
              </div>
            </article>

            <article className="bento-card bento-practice">
              <span className="icon-tile accent-coral"><ListChecks size={22} aria-hidden="true" /></span>
              <h3 className="h3">Practice that follows the conversation.</h3>
              <p>
                Ask for a set and Parley builds fresh problems from what you just worked on. Answers are checked by
                meaning, and wrong answers get a hint — not the key.
              </p>
              <div className="mini-problem" aria-hidden="true">
                <span className="chip chip--coral">medium</span>
                <p>Solve 2(x − 3) = 14. What comes first?</p>
                <div><span className="mini-answer">x = 10</span><span className="mini-try">Try again</span></div>
              </div>
            </article>

            <article className="bento-card bento-recap">
              <span className="icon-tile accent-blue"><History size={22} aria-hidden="true" /></span>
              <h3 className="h3">Leave with a recap, not a scrollback.</h3>
              <p>
                End a session and get a plain summary: what you covered, what clicked, what is still shaky, and what
                to try next. The whiteboard and uploads stay with it.
              </p>
              <div className="mini-recap" aria-hidden="true">
                <div className="mini-recap-head"><LogoMark size={22} /> <span>Session recap</span></div>
                <div className="mini-recap-line"><i className="dot dot--green" /><span>You explained the distributive step.</span></div>
                <div className="mini-recap-line"><i className="dot dot--yellow" /><span>Still shaky: signs when dividing by a negative.</span></div>
                <div className="mini-recap-line"><i className="dot dot--blue" /><span>Next: two fresh inequality problems.</span></div>
              </div>
            </article>

            <article className="bento-card bento-guardian">
              <span className="icon-tile accent-yellow"><Users size={22} aria-hidden="true" /></span>
              <h3 className="h3">A guardian view, without hovering.</h3>
              <p>
                A local guardian profile shows recaps, subjects, practice accuracy, and skills to revisit — in plain
                language, on the same browser.
              </p>
              <div className="mini-progress" aria-hidden="true">
                <div><span>Distributive property</span><strong>4/5</strong></div>
                <div className="bar"><i style={{ width: '80%' }} /></div>
                <div><span>Negative coefficients</span><strong>1/3</strong></div>
                <div className="bar"><i className="bar-warn" style={{ width: '33%' }} /></div>
              </div>
            </article>

            <article className="bento-card bento-subjects">
              <div className="bento-copy">
                <span className="icon-tile accent-blue"><BookOpen size={22} aria-hidden="true" /></span>
                <h3 className="h3">{SUBJECT_COUNT} subjects. One patient tutor.</h3>
                <p>
                  Math, sciences, English, history, world languages, test prep, arts, computer science, life skills,
                  and IB or international courses. Tap a subject and Parley adapts.
                </p>
                <Link to="/subjects" className="text-link">Browse every subject <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
              <div className="bento-subject-cloud" aria-hidden="true">
                {BENTO_SUBJECTS.map((name) => <span key={name}>{name}</span>)}
                <span className="more-pill">+{SUBJECT_COUNT - BENTO_SUBJECTS.length} more</span>
              </div>
            </article>

            <article className="bento-card bento-free">
              <div>
                <span className="free-sticker">$0</span>
                <h3 className="h3">Free is the whole plan.</h3>
                <p>
                  Every subject, every feature, every session. No “Pro” button waiting in the corner. The only thing
                  you bring is a free key.
                </p>
              </div>
              <Link to="/pricing" className="btn btn-secondary btn-sm">See what free includes</Link>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container subject-teaser">
          <div className="subject-teaser-copy">
            <SectionHead
              kicker="Subject coverage"
              title="From first equations to IB Theory of Knowledge."
              lede="Every subject in the catalog works the same way: Parley adapts its questions, vocabulary, and sketches to the course and your grade."
            />
            <form className="subject-search" onSubmit={onSearch} role="search">
              <label htmlFor="home-subject-search" className="sr-only">Search 177 subjects</label>
              <Search size={19} aria-hidden="true" />
              <input
                id="home-subject-search"
                type="search"
                placeholder="Try “calculus”, “biology”, or “Spanish”"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">Search subjects</button>
            </form>
            <div className="subject-category-list">
              {SUBJECT_CATEGORIES.map((category) => (
                <Link key={category} to={`/subjects?category=${encodeURIComponent(category)}`} className="subject-category-row">
                  <span>{category}</span>
                  <strong>{SUBJECTS_BY_CATEGORY[category].length}</strong>
                </Link>
              ))}
            </div>
          </div>
          <div className="subject-teaser-card">
            <div className="subject-teaser-card-head">
              <span className="kicker">A few favorites</span>
              <strong>{SUBJECT_COUNT} subjects &amp; courses</strong>
            </div>
            <div className="subject-favorite-list">
              {[
                ['Algebra 1', 'High school'],
                ['AP Chemistry', 'AP'],
                ['SAT Math', 'Exam'],
                ['IB Math: Analysis & Approaches HL', 'IB'],
                ['Spanish Conversation', 'Any'],
                ['Python Programming', 'Any'],
                ['AP US History', 'AP'],
                ['Creative Writing', 'Any'],
              ].map(([name, level]) => (
                <Link key={name} to={`/subjects?q=${encodeURIComponent(name)}`} className="subject-favorite">
                  <span>{name}</span>
                  <em>{level}</em>
                </Link>
              ))}
            </div>
            <p className="subject-teaser-foot">
              {SUBJECTS.length === 177 ? '177 subjects, checked and searchable.' : `${SUBJECTS.length} subjects, checked and searchable.`} Not sure where to start? Pick your course — Parley will ask what you are working on.
            </p>
          </div>
        </div>
      </section>

      <section className="section bg-ink honesty-section">
        <div className="container">
          <SectionHead
            light
            kicker="Built honestly"
            title="Warm, patient, and clear about the limits."
            lede="A study tool should be honest about what it is, what it stores, and when a human should step in."
          />
          <div className="honesty-grid">
            <article className="honesty-card">
              <span className="honesty-icon"><ShieldCheck size={24} aria-hidden="true" /></span>
              <h3 className="h3">It stays on the lesson.</h3>
              <p>
                Parley redirects off-topic conversations, refuses to help with live tests, and stops teaching to
                encourage a trusted adult or 988 if a student mentions self-harm. It is not a therapist or an
                emergency service.
              </p>
              <Link to="/safety" className="text-link text-link--light">See the safety guardrails <ArrowRight size={16} aria-hidden="true" /></Link>
            </article>
            <article className="honesty-card">
              <span className="honesty-icon honesty-icon--yellow"><LockKeyhole size={24} aria-hidden="true" /></span>
              <h3 className="h3">Your browser holds your data.</h3>
              <p>
                There is no Parley account server, no analytics, and no data selling. Profiles, sessions, uploads, and
                your key stay in this browser. Messages and selected upload excerpts go directly to the AI provider
                you choose.
              </p>
              <Link to="/safety" className="text-link text-link--light">Read what is stored <ArrowRight size={16} aria-hidden="true" /></Link>
            </article>
            <article className="honesty-card">
              <span className="honesty-icon honesty-icon--coral"><Sparkles size={24} aria-hidden="true" /></span>
              <h3 className="h3">It is AI, and it can be wrong.</h3>
              <p>
                We do not claim a Stanford partnership or a research lab. Parley uses a strong teaching prompt,
                structured outputs, and checks you can see. Always sanity-check big claims with your teacher or
                textbook.
              </p>
              <Link to="/research" className="text-link text-link--light">Read the teaching approach <ArrowRight size={16} aria-hidden="true" /></Link>
            </article>
          </div>
        </div>
      </section>

      <FaqList items={HOME_FAQ} title="A few things you might wonder." />

      <CtaBand
        title="Bring the question. Leave with the idea."
        text="Open Parley on a laptop, tablet, or phone. It is free, and there is nothing to cancel."
        primaryLabel="Start your first session"
        secondaryTo="/pricing"
        secondaryLabel="See the $0 plan"
      />
    </>
  );
}
