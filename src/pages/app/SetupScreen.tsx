import { KeyRound, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react';
import { KeyForm } from './KeyForm';

export function SetupScreen({ profileName }: { profileName?: string }) {
  return (
    <div className="setup-screen">
      <div className="setup-intro">
        <span className="tag-pill">First-run setup · about 2 minutes</span>
        <h1 className="h1">One small setup. Then you&apos;re learning.</h1>
        <p className="setup-lede">
          Parley has no paid AI subscription behind it. To keep every feature free and your data off any Parley server,
          you bring your own free AI key from Google AI Studio (or Groq). It takes about two minutes and needs no card.
        </p>
        <ul className="setup-benefits">
          <li>
            <span className="icon-tile accent-green"><Sparkles size={20} aria-hidden="true" /></span>
            <div>
              <strong>Free to use.</strong>
              <p>Google AI Studio gives you an API key with a free tier. Groq is an optional free backup. Parley itself costs $0.</p>
            </div>
          </li>
          <li>
            <span className="icon-tile accent-blue"><LockKeyhole size={20} aria-hidden="true" /></span>
            <div>
              <strong>Your key stays in this browser.</strong>
              <p>It is saved in local storage{profileName ? ` for ${profileName}` : ''} and sent only to the provider you choose. Parley has no server that sees it.</p>
            </div>
          </li>
          <li>
            <span className="icon-tile accent-yellow"><KeyRound size={20} aria-hidden="true" /></span>
            <div>
              <strong>No fake demo mode.</strong>
              <p>Until a key is connected, Parley will not pretend to tutor. No scripted answers, no sample chat, no surprise charges.</p>
            </div>
          </li>
        </ul>
        <div className="why-card">
          <KeyRound size={20} aria-hidden="true" />
          <div>
            <strong>Why does a tutor need an API key?</strong>
            <p>
              The AI model runs on Google&apos;s (or Groq&apos;s) servers, not inside this website. Your key tells that
              provider the request is yours. The provider&apos;s free-tier limits and privacy terms apply to messages you
              send.
            </p>
          </div>
        </div>
      </div>

      <div className="setup-card">
        <div className="setup-card-head">
          <div>
            <span className="kicker">Step 1 of 1</span>
            <h2 className="h2">Connect your AI provider</h2>
          </div>
          <span className="icon-tile accent-green" aria-hidden="true"><ShieldCheck size={24} /></span>
        </div>
        <KeyForm />
        <p className="setup-fine">
          No card fields. No billing. No Parley account server. You can change or remove your key any time in Settings.
        </p>
      </div>
    </div>
  );
}
