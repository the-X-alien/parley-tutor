import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CircleHelp,
  FileCheck2,
  KeyRound,
  Laptop,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PageDoodle } from '../../components/PageDoodle';
import { PageHero, SectionHead, CtaBand, FaqList, CompareTable, CheckList } from '../../components/MarketingUI';
import { usePageMeta } from '../../hooks/usePageMeta';

const FAQ = [
  {
    q: 'Is Parley really free?',
    a: 'Yes. Every feature, subject, and session is free. There are no paid plans, no trial countdown, no card fields, and no billing page anywhere in the app.',
  },
  {
    q: 'What is the catch?',
    a: 'There is no hidden paywall, but there is an honest trade-off: you bring your own free AI key from Google AI Studio or Groq. The provider’s free tier has rate limits, and its terms and privacy policy apply to messages you send through it. Parley itself does not charge anything.',
  },
  {
    q: 'How much does the free key cost?',
    a: 'Google AI Studio lets you create an API key for the Gemini API at no charge, with a free tier and published limits. Groq also offers a free tier for selected models. You do not need to add a card to use the free tiers.',
  },
  {
    q: 'What happens if I hit the free limit?',
    a: 'Parley shows the provider’s limit message and keeps your conversation. Wait for the limit to reset and try again, or add the other free provider key in Settings. If both keys are connected and one fails, Parley can fall back to the other.',
  },
  {
    q: 'Do I need a credit card?',
    a: 'No. Parley never asks for payment details. For your own protection, use a free-tier API key without billing enabled.',
  },
  {
    q: 'Why is it free if other tutors charge?',
    a: 'Parley runs as a static site in your browser. There is no server to rent, no database to maintain, and no staff to pay. Your browser stores your sessions locally and talks straight to the AI provider with the key you bring, so there is no per-session cost for Parley to pass on.',
  },
  {
    q: 'Can I use Parley in a classroom or with a study group?',
    a: 'Yes. Each student uses their own browser profile and their own free AI key. There is no teacher dashboard and no central student database.',
  },
  {
    q: 'What if I want to leave?',
    a: 'There is nothing to cancel. Clear your learning data in Settings, remove the site’s storage in your browser, or simply stop using it. Your files stay on your device until you delete them.',
  },
];

export default function PricingPage() {
  usePageMeta(
    'Pricing — everything is $0, forever — Parley',
    'Parley is free for students, forever. All 177 subjects, voice tutoring, whiteboard, uploads, practice, recaps, and the guardian view cost $0. No card, no paywall.',
  );

  return (
    <>
      <PageHero
        tone="lavender"
        badge="Simple, honest pricing"
        title={<>Free for every subject. <span className="marker">Forever.</span></>}
        lede="No tiers, no trial countdown, no card. Every subject and every feature cost $0. You bring a free AI key; Parley never charges you a cent."
        actions={
          <>
            <Link to="/app" className="btn btn-primary btn-lg">Open Parley — free <ArrowRight size={19} aria-hidden="true" /></Link>
            <a href="#math" className="btn btn-secondary btn-lg">See the math</a>
          </>
        }
        art={<PageDoodle kind="pricing" />}
      />

      <section className="section bg-white">
        <div className="container">
          <div className="free-plan-card">
            <div className="free-plan-main">
              <span className="kicker">The only plan</span>
              <h2 className="h2">Parley Free. Everything, for everyone.</h2>
              <div className="free-plan-price">
                <span className="free-price">$0</span>
                <span className="free-period">forever<br />no card, ever</span>
              </div>
              <p>
                One plan with every feature switched on. There is no “Pro” button, no session counter, and no feature
                waiting behind a paywall.
              </p>
              <Link to="/app" className="btn btn-primary btn-lg">Start learning free <ArrowRight size={19} aria-hidden="true" /></Link>
              <p className="free-plan-fine">You bring a free AI key. Parley never charges you.</p>
            </div>
            <div className="free-plan-list">
              <h3 className="h3">Every feature is included:</h3>
              <CheckList
                items={[
                  <><strong>All 177 subjects</strong> — math, science, English, history, languages, test prep, arts, CS, life skills, IB and international courses.</>,
                  <><strong>Voice tutoring</strong> — push-to-talk, hands-free, interrupt anytime, and typed fallback.</>,
                  <><strong>Shared whiteboard</strong> — step-by-step drawing by Parley, plus your own pen, undo, and clear.</>,
                  <><strong>PDF and image uploads</strong> — browser-side PDF text extraction, passage search, and vision for photos.</>,
                  <><strong>Practice problems</strong> — generated from your session, checked by meaning, with hints before answers.</>,
                  <><strong>Recaps and history</strong> — summaries, whiteboard snapshots, uploads, and practice results saved per session.</>,
                  <><strong>Guardian view</strong> — progress, skills, accuracy, and recaps on the same browser, for free.</>,
                  <><strong>Two free providers</strong> — Gemini by default, optional Groq as a backup. Bring one key or both.</>,
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section price-math" id="math">
        <div className="container">
          <SectionHead
            kicker="The math"
            title="Free is not a trick. It is the architecture."
            lede="Tutoring costs money because someone has to pay for time, servers, and staff. Parley removes the server and lets your browser do the work with a free key you control."
          />
          <div className="price-math-grid">
            <article className="price-math-card">
              <span className="price-math-tag">Typical human tutor</span>
              <p className="price-math-figure">$40–$80 <small>/ hour</small></p>
              <p>Set by the tutor or agency. Booked days ahead, one subject per tutor, and billed for every session.</p>
            </article>
            <article className="price-math-card">
              <span className="price-math-tag">Paid AI study apps</span>
              <p className="price-math-figure">$20–$40 <small>/ month</small></p>
              <p>A subscription per student, often with limits on the best explanations, voice time, or uploads.</p>
            </article>
            <article className="price-math-card price-math-card--hero">
              <span className="price-math-tag">Parley</span>
              <p className="price-math-figure">$0 <small>/ forever</small></p>
              <p>
                You bring a free Gemini or Groq key. Your browser stores your sessions and talks straight to the
                provider. No card, no paywall, nothing to cancel.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section" id="catch">
        <div className="container">
          <SectionHead
            kicker="The honest catch"
            title="No hidden paywall. Three real trade-offs."
            lede="Free should come with a clear explanation, not asterisks. Here is exactly how the money side works."
          />
          <div className="info-grid">
            <article className="info-card">
              <span className="icon-tile accent-blue"><KeyRound size={22} aria-hidden="true" /></span>
              <h3 className="h3">1. You bring a free AI key.</h3>
              <p>
                Parley does not include an AI subscription. You create a free key in Google AI Studio (or Groq) and
                paste it into the app. The key stays in this browser and is sent only to that provider. Free tiers have
                rate limits and can change. Provider terms and privacy policies apply.
              </p>
            </article>
            <article className="info-card">
              <span className="icon-tile accent-yellow"><Laptop size={22} aria-hidden="true" /></span>
              <h3 className="h3">2. Your browser is the backend.</h3>
              <p>
                A static site with local browser storage has no server bill. That is why Parley can stay free. It also
                means your sessions do not sync between devices, clearing browser data removes them, and there is no
                support team with a copy of your files.
              </p>
            </article>
            <article className="info-card">
              <span className="icon-tile accent-coral"><Sparkles size={22} aria-hidden="true" /></span>
              <h3 className="h3">3. There are no paid extras.</h3>
              <p>
                No ads, no sponsorships, no data selling, no “premium” voices or locked subjects. If Parley adds
                something later, it stays free here. The app has no payment code and never asks for card details.
              </p>
            </article>
          </div>
          <p className="soft-note">
            <ShieldCheck size={16} aria-hidden="true" /> Use a free-tier key without billing enabled. Do not paste a
            paid or shared key into any browser app. Read more in <Link to="/safety">Safety &amp; privacy</Link> or
            check <Link to="/about">how Parley stays free</Link>.
          </p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container split-section">
          <div className="split-copy">
            <SectionHead
              kicker="What you get for nothing"
              title="A useful tutor, not a free sample."
              lede="Some free tools are a demo with the real features hidden. Parley is the whole tool. The only outside piece is the AI key you choose."
            />
            <ul className="plain-checks">
              <li><FileCheck2 size={19} aria-hidden="true" /> No session limit written into Parley. Your only limits are the provider&apos;s free-tier limits.</li>
              <li><BadgeCheck size={19} aria-hidden="true" /> Every subject is unlocked. There is no “premium subject” list.</li>
              <li><CircleHelp size={19} aria-hidden="true" /> No sales calls, no upsells, no “book a demo” button.</li>
            </ul>
            <div className="inline-actions">
              <Link to="/subjects" className="btn btn-secondary">Browse all 177 subjects</Link>
              <Link to="/sign-in" className="text-link">See how local profiles work</Link>
            </div>
          </div>
          <div className="split-table">
            <CompareTable
              caption="Typical paid tutoring compared with Parley"
              leftLabel="Typical paid tutoring"
              rightLabel="Parley"
              rows={[
                { label: 'What it costs', left: 'Set by the tutor or service.', right: '$0. You bring a free AI key.' },
                { label: 'When sessions happen', left: 'Booked in advance.', right: 'Whenever you sit down.' },
                { label: 'Subjects', left: 'Usually one tutor per subject.', right: '177 subjects in one place.' },
                { label: 'Card required', left: 'Usually.', right: 'Never.' },
                { label: 'Cancellation', left: 'Remember to cancel.', right: 'Nothing to cancel.' },
              ]}
            />
          </div>
        </div>
      </section>

      <FaqList items={FAQ} title="Pricing questions" kicker="FAQ" />

      <CtaBand
        title="The price is not going to change."
        text="Open Parley, add a free key, and start your first session. There is no checkout waiting at the end."
        primaryLabel="Open Parley — $0"
        secondaryTo="/subjects"
        secondaryLabel="Browse subjects"
      />
    </>
  );
}
