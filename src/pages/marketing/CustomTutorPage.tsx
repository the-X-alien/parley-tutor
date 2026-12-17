import { Link } from 'react-router-dom';
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  FileText,
  Gauge,
  ListChecks,
  MessageCircleQuestion,
  Target,
  UserRound,
} from 'lucide-react';
import { PageDoodle } from '../../components/PageDoodle';
import { PageHero, SectionHead, CtaBand, FaqList, FeatureGrid } from '../../components/MarketingUI';
import { usePageMeta } from '../../hooks/usePageMeta';

const FAQ = [
  {
    q: 'Is the custom tutor a separate paid plan?',
    a: 'No. Customization is part of the free tutor for every subject. You choose your grade, course, goal, and materials when you start a session.',
  },
  {
    q: 'Does a person hand-build a plan for my child?',
    a: 'No. Parley is automatic and free. It adapts using the grade, subject, goal, uploads, and recent session recaps you provide. It does not have a hand-built human curriculum or an application review team.',
  },
  {
    q: 'Can I match my school’s course or state standards?',
    a: 'Yes, within reason. Pick the closest subject and describe your class or paste the unit name into today’s goal. Upload a syllabus or standards list as a PDF, and Parley can use those pages as reference during the session.',
  },
  {
    q: 'What if I do not know my grade level?',
    a: 'Choose “Other” and tell Parley how you want things explained: simpler, faster, more visual, or with more real-world examples. You can also change your grade on your local profile.',
  },
  {
    q: 'Will it remember my preferences next time?',
    a: 'Recent recaps are shared with the tutor in later sessions, and your local profile keeps your learning history on this browser. Mention how you like to learn (for example, “draw it first” or “give me smaller hints”) and the tutor can use that context.',
  },
];

export default function CustomTutorPage() {
  usePageMeta(
    'A custom tutor for your class and pace — free — Parley',
    'Tell Parley your grade, course, goal, and materials. Every session adapts automatically — no application, sales call, or fee.',
  );

  return (
    <>
      <PageHero
        tone="paper"
        badge="Custom tutor · Included free"
        title={<>A tutor that <span className="marker">fits your class,</span> not a generic syllabus.</>}
        lede="Tell Parley your grade, course, and what is coming up. Upload your syllabus, notes, or textbook. Every session adapts — with no application, no sales call, and no fee."
        actions={
          <>
            <Link to="/app" className="btn btn-primary btn-lg">Build your session <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link to="/subjects" className="btn btn-secondary btn-lg">Find your course</Link>
          </>
        }
        art={<PageDoodle kind="custom" />}
      />

      <section className="section">
        <div className="container">
          <SectionHead
            kicker="What gets customized"
            title="The tutor meets you where your class actually is."
            lede="No two courses are exactly alike. Parley uses a handful of simple inputs to shape every question, explanation, and sketch."
          />
          <FeatureGrid
            features={[
              { icon: <UserRound size={23} aria-hidden="true" />, title: 'Your grade level', text: 'Vocabulary, sentence length, and pacing shift for middle school, high school, AP, or IB. Choose “Other” for self-study or college courses.', accent: 'blue' },
              { icon: <BookOpen size={23} aria-hidden="true" />, title: 'Your course', text: 'Pick from 177 subjects. Parley uses the course focus to choose relevant examples and question types.', accent: 'yellow' },
              { icon: <Target size={23} aria-hidden="true" />, title: 'Your goal today', text: 'Add a quiz topic, unit name, or test date. The session starts from what you actually need to get done.', accent: 'coral' },
              { icon: <FileText size={23} aria-hidden="true" />, title: 'Your materials', text: 'Upload a chapter PDF, a syllabus, or a photo of tonight’s worksheet. Parley finds the relevant passages instead of guessing.', accent: 'mint' },
              { icon: <Gauge size={23} aria-hidden="true" />, title: 'Your pace', text: 'Say “give me a smaller hint”, “explain that again”, or “go faster”. Interrupt any time, out loud or in text.', accent: 'blue' },
              { icon: <ListChecks size={23} aria-hidden="true" />, title: 'Your practice', text: 'Practice problems are generated from the topic you just discussed, then checked by meaning with hints before the explanation.', accent: 'yellow' },
            ]}
          />
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <div className="split-section">
            <div className="split-copy">
              <SectionHead
                kicker="How it starts"
                title="Three choices. Then the lesson begins."
                lede="There is no intake form and no waiting for a plan to be built. You shape the session from the first minute."
              />
              <div className="numbered-list">
                <div className="numbered-item">
                  <span className="numbered-dot">1</span>
                  <div>
                    <h3 className="h4">Make a local student profile.</h3>
                    <p>Pick your grade. It stays on this device. A guardian can make a separate profile on the same browser.</p>
                  </div>
                </div>
                <div className="numbered-item">
                  <span className="numbered-dot">2</span>
                  <div>
                    <h3 className="h4">Pick a subject and say what&apos;s up.</h3>
                    <p>Search all 177 subjects. Add a goal like “Chapter 7 quiz Friday” or “I don&apos;t understand negative exponents.”</p>
                  </div>
                </div>
                <div className="numbered-item">
                  <span className="numbered-dot">3</span>
                  <div>
                    <h3 className="h4">Add your pages and start talking.</h3>
                    <p>Upload the chapter PDF or a photo. Hold the mic, go hands-free, or type. Parley takes it from there — one question at a time.</p>
                  </div>
                </div>
              </div>
              <p className="soft-note">
                <MessageCircleQuestion size={16} aria-hidden="true" /> No hand-built human plan. No application review.
                The customization is automatic, and it is free.
              </p>
            </div>
            <div className="split-table">
              <div className="custom-plan-card">
                <div className="custom-plan-head">
                  <span className="kicker">Example session setup</span>
                  <span className="chip chip--blue">Grade 9</span>
                </div>
                <div className="custom-plan-rows">
                  <div><span>Subject</span><strong>Algebra 2</strong></div>
                  <div><span>Today&apos;s goal</span><strong>Quadratic equations quiz on Friday</strong></div>
                  <div><span>Uploaded</span><strong>Chapter 7 review.pdf · 14 pages</strong></div>
                  <div><span>Starting point</span><strong>“I don&apos;t know when to factor or use the formula.”</strong></div>
                  <div><span>Tutor approach</span><strong>Ask what she notices first; sketch the parabola; one hint at a time</strong></div>
                </div>
                <div className="custom-plan-foot">
                  <AudioLines size={17} aria-hidden="true" /> Voice, whiteboard, practice, and recap are all included.
                </div>
              </div>
              <p className="tiny-note">
                This is an illustration of the settings you choose at the start of a session. Parley adapts from there
                based on what the student says and does.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            kicker="Continuity"
            title="Today's session shapes next week's."
            lede="A custom tutor should remember what happened. Parley keeps a recap, a whiteboard snapshot, and practice results on this device, and uses recent recaps as context next time."
          />
          <div className="info-grid">
            <article className="info-card">
              <span className="icon-tile accent-blue"><BookOpen size={22} aria-hidden="true" /></span>
              <h3 className="h3">Recaps with a next step</h3>
              <p>
                Each session ends with a plain summary: what you covered, what clicked, what is still shaky, and what
                to try next. The next session can pick up from that recap.
              </p>
            </article>
            <article className="info-card">
              <span className="icon-tile accent-yellow"><ListChecks size={22} aria-hidden="true" /></span>
              <h3 className="h3">Practice that follows the gaps</h3>
              <p>
                The practice generator looks at what you just discussed and writes fresh problems on that skill. The
                guardian view shows accuracy by skill so everyone can see what needs another look.
              </p>
            </article>
            <article className="info-card">
              <span className="icon-tile accent-green"><UserRound size={22} aria-hidden="true" /></span>
              <h3 className="h3">A guardian view, not a spy cam</h3>
              <p>
                A guardian profile on the same browser sees recaps, subjects, skills, and safety check-ins. It does not
                see your API key, and there is no email or remote monitoring.
              </p>
            </article>
          </div>
        </div>
      </section>

      <FaqList items={FAQ} title="Questions about customizing" kicker="Custom tutor FAQ" />

      <CtaBand
        title="Make the next session fit your class."
        text="Pick your subject, add your goal, and bring the chapter you are stuck on. It is free like everything else."
        primaryLabel="Start a custom session"
        secondaryTo="/subjects"
        secondaryLabel="Browse 177 subjects"
      />
    </>
  );
}
