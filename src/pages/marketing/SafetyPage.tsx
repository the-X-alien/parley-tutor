import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Ban,
  CloudOff,
  Database,
  ExternalLink,
  HardDrive,
  LifeBuoy,
  LockKeyhole,
  MessageCircleQuestion,
  PenLine,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { PageDoodle } from '../../components/PageDoodle';
import { PageHero, SectionHead, CtaBand, FaqList } from '../../components/MarketingUI';
import { usePageMeta } from '../../hooks/usePageMeta';

const FAQ = [
  {
    q: 'Does Parley record or store my voice?',
    a: 'No. Parley never records audio. Speech recognition runs through your browser’s Web Speech API, which turns speech into text. Parley receives that text transcript and saves it in your local session history. In Chrome, the browser itself may send audio to Google’s speech service.',
  },
  {
    q: 'Who can see my sessions and uploads?',
    a: 'Anyone who can use this browser profile and unlock your local profile can see them. There is no Parley account server, so there is no company dashboard or employee reading your files. On a shared device, use a PIN on your profile and sign out when you finish.',
  },
  {
    q: 'Is my data sold or used for ads?',
    a: 'No. Parley has no ads, analytics, trackers, or data-selling code. Messages and selected upload excerpts are sent directly from your browser to the AI provider whose key you use. That provider handles data under its own terms; check them before uploading sensitive material.',
  },
  {
    q: 'Does a guardian get notified if something concerning happens?',
    a: 'Not by email or push notification — Parley has no server to send those. If the local safety check pauses a lesson, a check-in card appears in the guardian view on the same browser. A guardian should check the app and talk with the student directly.',
  },
  {
    q: 'What if I upload a textbook or a worksheet?',
    a: 'For a PDF, the text is extracted and kept in your browser, and only the most relevant passages for your current question are sent to the AI provider. An image is sent to the provider for vision. Free tiers may use data to improve their services, so do not upload anything confidential.',
  },
  {
    q: 'How do I delete everything?',
    a: 'Delete individual sessions in History, delete a document in the Materials tab, or open Settings and use “Delete learning data” for a profile. Removing site data in your browser clears profiles, keys, sessions, and uploads. There is no cloud copy.',
  },
  {
    q: 'Is Parley safe for a 13-year-old?',
    a: 'It is designed for middle and high school students, with lesson guardrails, no ads, no social features, and no data selling. No AI tool is risk-free: a guardian should stay involved, especially around safety check-ins, and the student should know not to share personal information.',
  },
];

export default function SafetyPage() {
  usePageMeta(
    'Safety & privacy — clear guardrails, local data — Parley',
    'How Parley keeps sessions on the lesson, what it stores in your browser, what leaves your device, and when a human should step in.',
  );

  return (
    <>
      <PageHero
        tone="paper"
        badge="Safety & privacy · Clear terms"
        title={<>Safe for students. <span className="marker">Honest about limits.</span></>}
        lede="Parley stays on the lesson, keeps your data on your device, and tells you exactly what leaves it. It is a study tool — not a therapist, a parent, or an emergency service."
        actions={
          <>
            <Link to="/app" className="btn btn-primary btn-lg">Open Parley <ArrowUpRight size={19} aria-hidden="true" /></Link>
            <a href="#data" className="btn btn-secondary btn-lg">See what is stored</a>
          </>
        }
        art={<PageDoodle kind="safety" />}
      />

      <section className="section bg-white">
        <div className="container">
          <SectionHead
            kicker="Guardrails"
            title="Five rules the tutor is built to follow."
            lede="Some are instructions to the AI model. Some are checks in the app itself. We tell you which is which, because “trust us” is not a safety plan."
          />
          <div className="guardrail-grid">
            <article className="guardrail-card">
              <span className="icon-tile accent-blue"><MessageCircleQuestion size={22} aria-hidden="true" /></span>
              <h3 className="h3">1. It stays on the lesson.</h3>
              <p>
                The teaching prompt tells Parley to gently bring off-topic conversations back to the subject. It will
                not follow a student into unrelated or unsafe topics.
              </p>
            </article>
            <article className="guardrail-card">
              <span className="icon-tile accent-yellow"><PenLine size={22} aria-hidden="true" /></span>
              <h3 className="h3">2. No final-answer shortcut.</h3>
              <p>
                Parley is told never to give final answers or complete worked solutions, and never to help with a live
                test or quiz. Its whiteboard is not allowed to show the final answer either.
              </p>
            </article>
            <article className="guardrail-card guardrail-card--coral">
              <span className="icon-tile accent-coral"><AlertTriangle size={22} aria-hidden="true" /></span>
              <h3 className="h3">3. A safety pause before the AI.</h3>
              <p>
                If a student&apos;s message mentions self-harm or suicide, a local text check stops the request before
                it reaches the AI provider. Parley shows a crisis message with 988 and a trusted-adult prompt. A
                check-in card is then added to the guardian view.
              </p>
              <p className="guardrail-fine">
                This check is a simple keyword pattern, not a diagnosis. It can miss indirect language and can
                occasionally flag an innocent mention. A human should always follow up.
              </p>
            </article>
            <article className="guardrail-card">
              <span className="icon-tile accent-green"><UserCheck size={22} aria-hidden="true" /></span>
              <h3 className="h3">4. No pretending to be a person.</h3>
              <p>
                Parley is told to be clear that it is AI, to stay warm without forming a personal bond, and not to ask
                for a student&apos;s full name, school, address, or contact details.
              </p>
            </article>
            <article className="guardrail-card">
              <span className="icon-tile accent-blue"><ShieldCheck size={22} aria-hidden="true" /></span>
              <h3 className="h3">5. Checked outputs and no code execution.</h3>
              <p>
                AI replies must fit a strict shape: plain spoken text plus optional whiteboard steps. Every board step is
                validated and bounded. Rendered text is sanitized, and model output cannot run code or inject HTML.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section" id="data">
        <div className="container">
          <SectionHead
            kicker="What is stored"
            title="Your browser holds the learning. The provider answers the question."
            lede="Parley has no account server and no server database. There are exactly two places data can be: this browser, and the AI provider you choose."
          />
          <div className="data-grid">
            <article className="data-card">
              <div className="data-card-head">
                <span className="icon-tile accent-green"><HardDrive size={22} aria-hidden="true" /></span>
                <h3 className="h3">Kept on this device</h3>
              </div>
              <ul className="data-list">
                <li><strong>Local profiles:</strong> display name, role (student or guardian), grade, optional PIN stored as a one-way hash.</li>
                <li><strong>API keys:</strong> kept in this browser&apos;s localStorage, one set per profile. Anyone with access to this browser profile could read them, so use a free-tier key without billing.</li>
                <li><strong>Sessions:</strong> transcript text, recaps, whiteboard steps and snapshots, practice problems, answers, and results in IndexedDB.</li>
                <li><strong>Uploads:</strong> extracted PDF passages (plus page numbers) and downscaled images, stored in IndexedDB.</li>
                <li><strong>Settings:</strong> voice speed, voice choice, recognition language, and input mode.</li>
              </ul>
            </article>
            <article className="data-card">
              <div className="data-card-head">
                <span className="icon-tile accent-blue"><CloudOff size={22} aria-hidden="true" /></span>
                <h3 className="h3">Sent to your AI provider</h3>
              </div>
              <p className="data-note">
                These go directly from your browser to <strong>Google Gemini</strong> or <strong>Groq</strong>, depending
                on which key is active. Parley never sees them.
              </p>
              <ul className="data-list">
                <li>Your current message and recent transcript context.</li>
                <li>Subject, grade level, today&apos;s goal, and short summaries of recent sessions.</li>
                <li>The most relevant PDF passages (with page labels) for your question.</li>
                <li>Images you attached during the session, if your model supports vision.</li>
                <li>Practice questions, answer-checking text, and the transcript used to write a recap when you use those features.</li>
              </ul>
              <p className="guardrail-fine">
                Speech recognition audio is handled by your browser, not Parley. The provider&apos;s terms and privacy
                policy apply, and free tiers may use data to improve their products. Do not upload confidential
                documents.
              </p>
            </article>
            <article className="data-card">
              <div className="data-card-head">
                <span className="icon-tile accent-coral"><Ban size={22} aria-hidden="true" /></span>
                <h3 className="h3">Never done by Parley</h3>
              </div>
              <ul className="data-list data-list--no">
                <li>No Parley account server, server database, or cloud backup.</li>
                <li>No analytics, trackers, advertising, or data selling.</li>
                <li>No audio recordings made or stored by Parley.</li>
                <li>No email or push notifications — a guardian view updates only on this browser.</li>
                <li>No human monitoring team. Nobody at Parley reads your sessions.</li>
              </ul>
            </article>
          </div>
          <div className="data-controls">
            <Database size={19} aria-hidden="true" />
            <p>
              <strong>You are in control.</strong> Delete a session from History, remove an upload in Materials, or open
              Settings → Delete learning data. Clearing this site&apos;s storage in your browser removes everything,
              including your profile and keys. There is no cloud copy to request.
            </p>
          </div>
        </div>
      </section>

      <section className="section bg-ink safety-human-section">
        <div className="container">
          <div className="safety-human">
            <span className="safety-human-icon"><LifeBuoy size={30} aria-hidden="true" /></span>
            <div>
              <span className="kicker kicker--light">When a human should step in</span>
              <h2 className="h2">Parley is a study tool. It is not an emergency service.</h2>
              <p>
                If a student might hurt themselves or someone else, do not wait for an app. If someone is in immediate
                danger in the US, call <strong>911</strong>. For emotional crisis support in the US, call or text{' '}
                <strong>988</strong> — the Suicide &amp; Crisis Lifeline — or visit{' '}
                <a href="https://988lifeline.org/" target="_blank" rel="noopener noreferrer">
                  988lifeline.org <ExternalLink size={13} aria-hidden="true" />
                </a>. Outside the US, contact your local emergency number. Tell a trusted adult: a parent, guardian,
                school counselor, or teacher.
              </p>
              <p>
                Parley cannot diagnose, treat, or keep anyone safe. A safety pause is a moment to involve a real person,
                not a substitute for one.
              </p>
              <div className="guardian-checkin">
                <LockKeyhole size={18} aria-hidden="true" />
                <p>
                  <strong>For guardians:</strong> a safety pause adds a check-in card to the guardian view in this
                  browser. Parley does not contact anyone. Check in with your student directly and review the pace and
                  subjects as needed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FaqList items={FAQ} title="Questions about safety and privacy" kicker="Safety FAQ" />

      <CtaBand
        title="Clear rules. No fine print."
        text="Open a session when you are ready. Use a free-tier key, keep personal details out of your uploads, and involve a trusted adult when it matters."
        primaryLabel="Open Parley — free"
        secondaryTo="/research"
        secondaryLabel="Read the teaching approach"
      />
    </>
  );
}
