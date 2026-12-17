import { Link } from 'react-router-dom';
import {
  ArrowRight,
  AudioLines,
  Brain,
  Ear,
  Hand,
  Keyboard,
  Mic,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { PageDoodle } from '../../components/PageDoodle';
import { PageHero, SectionHead, CtaBand, FaqList, CompareTable, CheckList } from '../../components/MarketingUI';
import { usePageMeta } from '../../hooks/usePageMeta';

const FAQ = [
  {
    q: 'Can I really interrupt Parley while it is talking?',
    a: 'Yes. Press and hold the mic button or hold Space while Parley is speaking, or simply start talking in hands-free mode. Parley cancels speech output immediately and listens to your new question. The partial reply stays in the transcript so you can still read it.',
  },
  {
    q: 'What is the difference between push-to-talk and hands-free?',
    a: 'Push-to-talk listens only while you hold the mic button (or the Space bar). Release to send. Hands-free keeps listening between turns, sends when you pause, and lets you interrupt Parley by speaking. Push-to-talk is more reliable in noisy rooms and on shared laptops.',
  },
  {
    q: 'Does my browser support voice input?',
    a: 'Voice input uses the Web Speech API. Current Chrome and Edge on desktop and Android have the best support. Safari support varies by version and device. If speech recognition is not available, Parley clearly says so and you can type every message instead — all other features still work.',
  },
  {
    q: 'Does Parley record my voice?',
    a: 'No. Parley never records or stores audio. Speech recognition is handled by your browser; in Chrome that may involve sending audio to Google’s speech service. Parley only receives the text transcript that the browser returns and stores that text in your local session history.',
  },
  {
    q: 'Will hands-free mode hear Parley’s own voice?',
    a: 'A lightweight echo filter ignores transcripts that largely repeat what Parley is currently saying. Speakers vary, so headphones give the cleanest result. If hands-free ever misfires, switch to push-to-talk or type.',
  },
  {
    q: 'Can I use voice for world languages?',
    a: 'Yes. Recognition language can be set in Settings (for example Spanish, French, Mandarin, Japanese, or Korean). The spoken reply uses the matching voice if your device has one. Voice quality and availability depend on the voices installed in your browser and operating system.',
  },
  {
    q: 'Is voice tutoring free?',
    a: 'Yes. Voice, whiteboard, uploads, practice, history, and the guardian view are all free. You use your own free Gemini or Groq API key, stored only in this browser.',
  },
];

export default function VoiceAiTutorPage() {
  usePageMeta(
    'Voice AI tutor that listens and can be interrupted — Parley',
    'Parley is a free voice AI tutor for grades 6–12. Talk out loud, interrupt anytime, and watch the idea get drawn on a shared whiteboard.',
  );

  return (
    <>
      <PageHero
        tone="paper"
        badge="Voice AI tutor · Push-to-talk & hands-free"
        title={<>A voice tutor that <span className="marker">actually listens.</span></>}
        lede="Say the confusing part out loud. Parley answers, asks one question back, and sketches it on the board. Start talking while it is speaking and it stops — instantly."
        actions={
          <>
            <Link to="/app" className="btn btn-primary btn-lg">Start talking — free <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link to="/ai-tutor" className="btn btn-secondary btn-lg">See how sessions work</Link>
          </>
        }
        art={<PageDoodle kind="voice" />}
      />

      <section className="section bg-white">
        <div className="container">
          <SectionHead
            kicker="The voice loop"
            title="A conversation, not a voice memo."
            lede="Parley speaks in short, listenable pieces. You stay in control of when it listens and when it stops."
          />
          <div className="loop-grid">
            <article className="loop-card">
              <span className="loop-icon"><Ear size={24} aria-hidden="true" /></span>
              <span className="loop-step">01 · You talk</span>
              <h3 className="h3">Start with your own words.</h3>
              <p>
                “I don’t get why you flip the inequality sign.” Say it however it comes out. Hold the mic, hold Space,
                or turn on hands-free.
              </p>
            </article>
            <article className="loop-card loop-card--blue">
              <span className="loop-icon"><Brain size={24} aria-hidden="true" /></span>
              <span className="loop-step">02 · Parley answers</span>
              <h3 className="h3">A short reply, one question, a sketch.</h3>
              <p>
                The reply is spoken out loud and shown as text. Helpful steps appear on the whiteboard while Parley
                explains. Usually two to four sentences — never a lecture.
              </p>
            </article>
            <article className="loop-card">
              <span className="loop-icon"><Square size={23} aria-hidden="true" /></span>
              <span className="loop-step">03 · You interrupt</span>
              <h3 className="h3">Cut in whenever you need.</h3>
              <p>
                Press the mic or just start talking in hands-free mode. Speech stops immediately, the unfinished reply
                stays in the transcript, and Parley listens to your new question.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            kicker="Two ways to talk"
            title="Pick the mode that fits the room."
            lede="Both modes send the same kind of message to the same tutor. Nothing is missing if you use the other one — or if you type."
          />
          <div className="mode-grid">
            <article className="mode-card">
              <div className="mode-head">
                <span className="icon-tile accent-blue"><Hand size={23} aria-hidden="true" /></span>
                <div>
                  <h3 className="h3">Push-to-talk</h3>
                  <span className="mode-tag">Best for noisy rooms and shared laptops</span>
                </div>
              </div>
              <p>
                Hold the round mic button — or hold the Space bar when you are not typing in a box. Parley listens
                only while you hold it. Let go and your words are sent.
              </p>
              <CheckList
                items={[
                  'Nothing is listened to between turns.',
                  'Works on phones with press-and-hold.',
                  'Starting a hold while Parley speaks interrupts it.',
                ]}
              />
            </article>
            <article className="mode-card mode-card--blue">
              <div className="mode-head">
                <span className="icon-tile accent-yellow"><AudioLines size={23} aria-hidden="true" /></span>
                <div>
                  <h3 className="h3">Hands-free</h3>
                  <span className="mode-tag">Best for thinking out loud with your hands busy</span>
                </div>
              </div>
              <p>
                Turn hands-free on and speak naturally. When you pause, Parley takes its turn. After the reply, it
                starts listening again — and it stays awake while speaking so you can jump in.
              </p>
              <CheckList
                items={[
                  'Hands stay free for writing or drawing.',
                  'An echo filter ignores Parley’s own voice.',
                  'Headphones make barge-in even more reliable.',
                ]}
              />
            </article>
            <article className="mode-card mode-card--paper">
              <div className="mode-head">
                <span className="icon-tile accent-green"><Keyboard size={23} aria-hidden="true" /></span>
                <div>
                  <h3 className="h3">Type instead</h3>
                  <span className="mode-tag">Works everywhere, including browsers without speech</span>
                </div>
              </div>
              <p>
                Every message can be typed. If speech recognition is unavailable — or your mic is muted — the composer
                is always there. Parley still reads its replies aloud if your browser has speech synthesis.
              </p>
              <CheckList
                items={[
                  'No microphone permission needed.',
                  'A dependable fallback for quiet classrooms and libraries.',
                  'All uploads, drawing, practice, and recaps still work.',
                ]}
              />
            </article>
          </div>
          <p className="soft-note">
            <Mic size={16} aria-hidden="true" /> Voice input needs a browser with the Web Speech API (best in current
            Chrome and Edge). Speech output uses your device’s built-in voices, so the exact sound depends on your
            browser and operating system.
          </p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container split-section">
          <div className="split-copy">
            <SectionHead
              kicker="Barge-in"
              title="The fastest way to learn is to interrupt."
              lede="A tutor who keeps talking past the confusing part is just a podcast. Parley treats your interruption as the most useful signal in the room."
            />
            <p>
              Press the mic button or hold Space while Parley is speaking. In hands-free mode, just start talking. The
              speech engine is cancelled on the spot, the thinking request is aborted if one was still running, and
              your new question becomes the next turn.
            </p>
            <p>
              The unfinished reply stays in the transcript, so you can read what you missed. In hands-free mode, a
              small echo filter compares what the microphone heard with what Parley is saying and ignores obvious
              feedback from your speakers.
            </p>
            <div className="inline-actions">
              <Link to="/app" className="btn btn-primary">Try it with a free key <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link to="/safety" className="text-link">How voice data is handled</Link>
            </div>
          </div>
          <div className="split-table">
            <CompareTable
              caption="Typed chat compared with a voice tutor"
              leftLabel="Typed chat"
              rightLabel="Parley voice"
              rows={[
                { label: 'How you ask', left: 'Type a clean prompt.', right: 'Think out loud, even half-formed.' },
                { label: 'When you get confused', left: 'Finish typing first.', right: 'Cut in mid-sentence.' },
                { label: 'What comes back', left: 'A block of text.', right: 'A short spoken reply, one question, and a sketch.' },
                { label: 'Your hands', left: 'On the keyboard.', right: 'Free for paper, a stylus, or the board.' },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="voice-callout">
            <span className="voice-callout-icon"><ShieldCheck size={26} aria-hidden="true" /></span>
            <div>
              <h2 className="h3">What happens to your voice?</h2>
              <p>
                Parley does not record or keep audio. Speech recognition is provided by your browser: in Chrome, audio
                may be sent to Google’s speech service to become text. Parley receives that text and saves it in your
                local session transcript. Spoken replies are generated by your device’s speech synthesis. No human at
                Parley listens to anything.
              </p>
            </div>
          </div>
        </div>
      </section>

      <FaqList items={FAQ} title="Questions about voice tutoring" kicker="Voice FAQ" />

      <CtaBand
        title="Ready to talk it through?"
        text="Bring a free key, pick a subject, and try one question out loud. Typing works too, whenever you want."
        primaryLabel="Start a voice session"
        secondaryTo="/pricing"
        secondaryLabel="Everything is $0"
      />
    </>
  );
}
