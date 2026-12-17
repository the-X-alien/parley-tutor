import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import {
  SUBJECT_CATEGORIES,
  SUBJECT_COUNT,
  SUBJECT_LEVELS,
  filterSubjects,
  type Subject,
  type SubjectCategory,
  type SubjectLevel,
} from '../../data/subjects';

const CATEGORY_BLURBS: Record<SubjectCategory, string> = {
  Math: 'From first algebra to calculus and statistics, with step-by-step work on a shared whiteboard.',
  Science: 'Biology, chemistry, physics, and earth science — with diagrams and practice built from your session.',
  'English & Writing': 'Close reading, essays, grammar, and literature, with questions that sharpen your own argument.',
  'History & Social Studies': 'World history, U.S. history, government, and geography. Parley helps you see causes, not just dates.',
  'World Languages': 'Spanish, French, Mandarin, and more. Practice conversation, grammar, and vocabulary out loud.',
  'Test Prep': 'SAT, ACT, and AP review that explains the reasoning instead of handing over tricks.',
  'Arts & Music': 'Music theory, art history, and studio practice, explained in plain language.',
  'Computer Science': 'Intro programming, Python, web development, and AP CS, with hints before solutions.',
  'Business & Life Skills': 'Personal finance, economics, and practical skills for life after school.',
  'IB & International': 'IB, A-Level, and international courses, matched to your syllabus and grade level.',
};

const QUICK_SEARCHES = ['Algebra', 'Biology', 'SAT', 'Spanish', 'Python', 'IB'];

export default function SubjectsPage() {
  usePageMeta(
    `All ${SUBJECT_COUNT} subjects and courses — Parley`,
    'Search every subject Parley tutors: math, science, English, history, world languages, test prep, arts, computer science, life skills, and IB or international courses.',
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const rawCategory = searchParams.get('category') ?? 'All';
  const rawLevel = searchParams.get('level') ?? 'All';
  const category: SubjectCategory | 'All' = (SUBJECT_CATEGORIES as string[]).includes(rawCategory)
    ? (rawCategory as SubjectCategory)
    : 'All';
  const level: SubjectLevel | 'All' = (SUBJECT_LEVELS as string[]).includes(rawLevel)
    ? (rawLevel as SubjectLevel)
    : 'All';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const filtered = useMemo(
    () => filterSubjects({ query, category, level }),
    [query, category, level],
  );

  const grouped = useMemo(() => {
    return SUBJECT_CATEGORIES.map((cat) => ({
      category: cat,
      items: filtered.filter((subject) => subject.category === cat),
    })).filter((group) => group.items.length > 0);
  }, [filtered]);

  const hasFilters = Boolean(query.trim()) || category !== 'All' || level !== 'All';

  return (
    <>
      <section className="subjects-hero">
        <div className="container">
          <div className="subjects-hero-grid">
            <div className="subjects-hero-copy">
              <span className="kicker">Every subject, one tutor</span>
              <h1 className="page-title">Subjects Parley tutors</h1>
              <p className="page-lede">
                Every subject below is selectable in Parley. Search by course, topic, exam, or category — then start a
                session that adapts to your grade level and what you upload.
              </p>
            </div>
            <div className="subjects-hero-art" aria-hidden="true">
              <img src="/images/collage-tutor.webp" alt="" />
            </div>
          </div>

          <div className="subjects-search-wrap">
            <div className="subjects-search-bar">
              <label htmlFor="subjects-search" className="sr-only">Search subjects and courses</label>
              <Search size={20} aria-hidden="true" />
              <input
                id="subjects-search"
                type="search"
                placeholder="Search 177 subjects — try “quadratic”, “genetics”, “Japanese”, “AP”…"
                value={query}
                onChange={(event) => updateParam('q', event.target.value)}
                autoComplete="off"
              />
              {query && (
                <button type="button" className="subjects-search-clear" onClick={() => updateParam('q', '')} aria-label="Clear search">
                  <X size={18} aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="subjects-search-count">
              <strong>{SUBJECT_COUNT} subjects &amp; courses</strong> · math, science, English, languages, test prep, arts,
              CS, life skills, and IB
            </p>
            <div className="subject-quick-searches">
              <span>Try:</span>
              {QUICK_SEARCHES.map((term) => (
                <button key={term} type="button" onClick={() => updateParam('q', term)} className={query === term ? 'is-active' : ''}>
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section subjects-browser">
        <div className="container">
          <div className="subject-filters">
            <div className="filter-pills" role="group" aria-label="Filter by category">
              <button
                type="button"
                className={`filter-pill ${category === 'All' ? 'is-active' : ''}`}
                aria-pressed={category === 'All'}
                onClick={() => updateParam('category', 'All')}
              >
                All <span>{SUBJECT_COUNT}</span>
              </button>
              {SUBJECT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill ${category === cat ? 'is-active' : ''}`}
                  aria-pressed={category === cat}
                  onClick={() => updateParam('category', cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="filter-level">
              <label htmlFor="subject-level">Level</label>
              <select
                id="subject-level"
                className="select"
                value={level}
                onChange={(event) => updateParam('level', event.target.value)}
              >
                <option value="All">All levels</option>
                {SUBJECT_LEVELS.map((item) => (
                  <option key={item} value={item}>{item === 'Any' ? 'Any level' : item}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="subject-results-bar" aria-live="polite">
            <p>
              Showing <strong>{filtered.length}</strong> of {SUBJECT_COUNT} subjects
              {query.trim() ? <> for “{query.trim()}”</> : null}
              {category !== 'All' ? <> in <strong>{category}</strong></> : null}
              {level !== 'All' ? <> at <strong>{level === 'Any' ? 'any level' : level}</strong></> : null}
            </p>
            {hasFilters && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
                Clear all filters
              </button>
            )}
          </div>

          {grouped.length === 0 ? (
            <div className="subjects-empty">
              <span className="icon-tile accent-blue"><Search size={24} aria-hidden="true" /></span>
              <h2 className="h3">No subject matches that search yet.</h2>
              <p>
                Try a shorter word like “biology”, “calculus”, or “SAT”. You can also clear a filter, or start a
                session and describe what you are studying in your own words.
              </p>
              <div className="inline-actions">
                <button type="button" className="btn btn-primary" onClick={clearFilters}>Clear search and filters</button>
                <Link to="/app" className="btn btn-secondary">Open Parley</Link>
              </div>
            </div>
          ) : (
            <div className="subject-groups">
              {grouped.map((group) => (
                <section
                  className="subject-group"
                  key={group.category}
                  aria-labelledby={`group-${group.category.replace(/[^a-z]/gi, '-')}`}
                >
                  <div className="subject-group-head">
                    <h2 id={`group-${group.category.replace(/[^a-z]/gi, '-')}`} className="h3">{group.category}</h2>
                    <p className="subject-group-blurb">{CATEGORY_BLURBS[group.category]}</p>
                    <span>{group.items.length} {group.items.length === 1 ? 'subject' : 'subjects'}</span>
                  </div>
                  <div className="subject-grid">
                    {group.items.map((subject) => (
                      <SubjectCard key={subject.slug} subject={subject} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          <div className="subjects-footnote">
            <strong>Don&apos;t see your exact class?</strong> Pick the closest subject and tell Parley what you are
            studying. It adapts to your course, grade, and uploaded materials. Every subject here uses the same free
            tutor, voice controls, whiteboard, and saved recaps.
          </div>
        </div>
      </section>
    </>
  );
}

function SubjectCard({ subject }: { subject: Subject }) {
  return (
    <Link
      to={`/app?subject=${encodeURIComponent(subject.name)}`}
      className="subject-card"
      aria-label={`Start a session in ${subject.name}`}
    >
      <div className="subject-card-top">
        <h3 className="subject-card-name">{subject.name}</h3>
        <span className={`level-badge level-badge--${subject.level.toLowerCase().replace(/\s+/g, '-')}`}>{subject.level}</span>
      </div>
      <p className="subject-card-focus">{subject.focus}</p>
      <span className="subject-card-link" aria-hidden="true">Start a session <ArrowRight size={14} aria-hidden="true" /></span>
    </Link>
  );
}
