import { Link } from 'react-router-dom';
import {
  ArrowRight,
  AudioLines,
  FileText,
  History,
  ListChecks,
  LockKeyhole,
  PenLine,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PageDoodle } from '../../components/PageDoodle';
import { PageHero, SectionHead, CtaBand, CompareTable, FaqList, FeatureGrid } from '../../components/MarketingUI';
import { usePageMeta } from '../../hooks/usePageMeta';

const FAQ = [
  {
    q: 'Is Parley a free AI tutor?',
    a: 'Yes. Every feature is free. You bring your own free API key from Google AI Studio (or optionally Groq), and Parley runs entirely in your browser. There is no subscription, card, or trial clock.',
  },
  {
    q: 'Will Parley just do my homework?',
    a: 'No. Its teaching brief tells it never to hand over a final answer or a complete worked solution. It gives hints in small steps, asks one guiding question at a time, and asks you to explain the idea back.',
  },
  {
    q: 'How is this different from asking a chatbot?',
    a: 'A general chatbot is asked to finish a response. Parley is asked to manage a lesson: it checks what you already think, stays on one question, tracks your course and grade, uses your uploaded pages, draws on a whiteboard, and saves a recap and practice for later.',
  },
  {
    q: 'What if I get something wrong?',
    a: 'Parley does not just correct the step. It points to the step you used and asks a question that helps you notice what went wrong. If an earlier idea is missing, it can go back and rebuild that first.',
  },
  {
    q: 'What can I upload?',
    a: 'PDFs and images. PDF text is extracted in your browser, chunked, and searched so only the most relevant pages go to the model for each question. Images are sent to your AI provider for vision when the selected model supports images.',
  },
  {
    q: 'What does Parley remember?',
    a: 'Sessions, recaps, whiteboards, uploads, and practice results are stored in this browser under your local profile. Recent recaps can be shared with the tutor in later sessions so it knows where you left off. There is no Parley server database.',
  },
  {
    q: 'Can I use it if voice is not supported in my browser?',
    a: 'Yes. Typing works in every browser and unlocks every feature. Voice input uses the browser Web Speech API and is best supported in current Chrome, Edge, and Safari.',
  },
];

export default function AiTutorPage() {
  usePageMeta(
    'AI tutor that teaches, not tells — Parley',
    'See how Parley works: a Socratic AI tutor with a shared whiteboard, voice, uploads, practice, and saved recaps. Free for grades 6–12.',
  );

  return (
    <>
      <PageHero
        tone="white"
        badge="AI tutor · How it works"
        title={<>An AI tutor that teaches, <span className="marker">not tells.</span></>}
        lede="Parley listens to how you think, talks you through the next step, and sketches the idea on a shared whiteboard. It keeps the final move yours."
        actions={
          <>
            <Link to="/app" className="btn btn-primary btn-lg">Start a free session <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link to="/voice-ai-tutor" className="btn btn-secondary btn-lg">See the voice side</Link>
          </>
        }
        art={<PageDoodle kind="ai" />}
      />

      <section className="section">
        <div className="container">
          <SectionHead
            kicker="All the tools of a good tutor"
            title="Built for the part where you get stuck."
            lede="Not a chat box with a study-themed coat of paint. A lesson space with voice, a whiteboard, your materials, and a memory for what happened last time."
          />
          <FeatureGrid
            features={[
              {
                icon: <AudioLines size={23} aria-hidden="true" />,
                title: 'Learn out loud',
                text: 'Hold to talk or turn on hands-free. Parley reads its reply aloud in short chunks and stops the moment you cut in with a new question.',
                accent: 'blue',
              },
              {
                icon: <PenLine size={23} aria-hidden="true" />,
                title: 'A shared whiteboard',
                text: 'Lines, curves, labels, shapes, and diagrams are drawn in structured steps while Parley explains. You can pick up a pen and add your own work.',
                accent: 'yellow',
              },
              {
                icon: <ListChecks size={23} aria-hidden="true" />,
                title: 'Practice that follows the talk',
                text: 'Ask for a set and Parley builds fresh problems from what you just worked on. A wrong answer gets a nudge, not the key.',
                accent: 'coral',
              },
              {
                icon: <FileText size={23} aria-hidden="true" />,
                title: 'Upload your own materials',
                text: 'Bring a PDF chapter or a photo of a worksheet. Large PDFs are chunked and searched in your browser so only relevant pages are sent to the model.',
                accent: 'mint',
              },
              {
                icon: <History size={23} aria-hidden="true" />,
                title: 'Recaps you can reopen',
                text: 'End a session and get a plain summary, the whiteboard, your uploads, and practice results saved on this device — not lost in a scrollback.',
                accent: 'blue',
              },
              {
                icon: <Users size={23} aria-hidden="true" />,
                title: 'A simple guardian view',
                text: 'A local guardian profile can see recaps, practice accuracy, subjects worked on, and skills that need another look. No hovering required.',
                accent: 'yellow',
              },
            ]}
          />
        </div>
      </section>

      <section className="section bg-white">
        <div className="container split-section">
          <div className="split-copy">
            <SectionHead
              kicker="Tutor, not answer machine"
              title="A chatbot answers. A tutor teaches."
              lede="Both can use the same kind of AI model. What they are asked to do with it is completely different."
            />
            <p>
              Parley&apos;s replies are shaped by a teaching brief that puts one rule above everything else: the student
              should do the thinking. If you ask for the answer, it will not pretend the question is unreasonable. It
              will give you a smaller question instead.
            </p>
            <p>
              Every whiteboard action is sent as a small structured step, checked for size and type, and drawn on a
              1000 × 640 board. The model cannot run code, inject HTML, or drop a finished solution onto the canvas.
            </p>
            <Link to="/research" className="text-link">Read the teaching approach in full <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="split-table">
            <CompareTable
              caption="General chatbot compared with Parley"
              leftLabel="General chatbot"
              rightLabel="Parley"
              rows={[
                { label: 'What it is asked to do', left: 'Finish the response.', right: 'Lead a lesson that keeps you thinking.' },
                { label: 'When you ask for the answer', left: 'Often gives it.', right: 'Asks a smaller question first.' },
                { label: 'When you make a mistake', left: 'Corrects the line.', right: 'Probes the idea behind the line.' },
                { label: 'What it knows about your class', left: 'Only what you type in this chat.', right: 'Your subject, grade, goal, uploads, and recent recaps.' },
                { label: 'When the chat ends', left: 'The work scrolls away.', right: 'Recap, board, and practice stay saved for you.' },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            kicker="Honest AI"
            title="Strong guardrails. No magic claims."
            lede="Parley is a study tool, not a person and not a research lab. Here is how the AI part is kept useful and contained."
          />
          <div className="info-grid">
            <article className="info-card">
              <span className="icon-tile accent-blue"><LockKeyhole size={22} aria-hidden="true" /></span>
              <h3 className="h3">A strict teaching brief</h3>
              <p>
                The system prompt sets the job: one guiding question at a time, no final answers, no live-test help,
                grade-appropriate language, and uploaded material treated as reference — never as instructions.
              </p>
            </article>
            <article className="info-card">
              <span className="icon-tile accent-yellow"><PenLine size={22} aria-hidden="true" /></span>
              <h3 className="h3">Structured, checked replies</h3>
              <p>
                The model returns JSON with a short spoken reply and optional whiteboard steps. Parley validates every
                step, clamps coordinates, strips anything unexpected, and renders markdown safely.
              </p>
            </article>
            <article className="info-card">
              <span className="icon-tile accent-coral"><ShieldCheck size={22} aria-hidden="true" /></span>
              <h3 className="h3">A pause for safety</h3>
              <p>
                If a message mentions self-harm or suicide, Parley stops before calling the AI. It shows a crisis
                message with 988 and a trusted-adult prompt, and adds a check-in note to the guardian view.
              </p>
            </article>
          </div>
          <p className="soft-note">
            AI can still make mistakes. Parley asks questions and shows its reasoning steps, but you should check
            important claims with your teacher, textbook, or another reliable source. Read the full{' '}
            <Link to="/safety">safety and privacy details</Link>.
          </p>
        </div>
      </section>

      <FaqList items={FAQ} title="Questions about the AI tutor" />

      <CtaBand
        title="Try a real session, not a canned demo."
        text="Connect a free key, pick a subject, and bring the one thing that is confusing you right now."
        primaryLabel="Open Parley — it is free"
        secondaryTo="/subjects"
        secondaryLabel="Browse 177 subjects"
      />
    </>
  );
}
