export type SubjectLevel =
  | 'Middle school'
  | 'High school'
  | 'AP'
  | 'IB'
  | 'Exam'
  | 'Any';

export type SubjectCategory =
  | 'Math'
  | 'Science'
  | 'English & Writing'
  | 'History & Social Studies'
  | 'World Languages'
  | 'Test Prep'
  | 'Arts & Music'
  | 'Computer Science'
  | 'Business & Life Skills'
  | 'IB & International';

export interface Subject {
  name: string;
  slug: string;
  category: SubjectCategory;
  level: SubjectLevel;
  focus: string;
}

export const SUBJECT_CATEGORIES: SubjectCategory[] = [
  'Math',
  'Science',
  'English & Writing',
  'History & Social Studies',
  'World Languages',
  'Test Prep',
  'Arts & Music',
  'Computer Science',
  'Business & Life Skills',
  'IB & International',
];

export const SUBJECT_LEVELS: SubjectLevel[] = [
  'Middle school',
  'High school',
  'AP',
  'IB',
  'Exam',
  'Any',
];

type Entry = readonly [name: string, level: SubjectLevel, focus: string];

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function build(category: SubjectCategory, entries: readonly Entry[]): Subject[] {
  return entries.map(([name, level, focus]) => ({
    name,
    slug: slugify(name),
    category,
    level,
    focus,
  }));
}

// 177 original entries, grouped into ten categories. Counts are checked by a unit test.
const SUBJECTS_RAW: Subject[] = [
  ...build('Math', [
    ['Pre-Algebra', 'Middle school', 'Variables, fractions, ratios, and first equations.'],
    ['Algebra 1', 'High school', 'Linear equations, functions, systems, and quadratics.'],
    ['Geometry', 'High school', 'Proofs, triangles, circles, and transformations.'],
    ['Algebra 2', 'High school', 'Polynomials, exponentials, logarithms, and sequences.'],
    ['Trigonometry', 'High school', 'The unit circle, identities, and triangle laws.'],
    ['Precalculus', 'High school', 'Functions, vectors, sequences, and limits preview.'],
    ['AP Precalculus', 'AP', 'Polynomial, exponential, and trigonometric functions.'],
    ['AP Calculus AB', 'AP', 'Limits, derivatives, integrals, and the FTC.'],
    ['AP Calculus BC', 'AP', 'Series, parametric curves, polar, and advanced integration.'],
    ['Calculus', 'High school', 'A first course in limits, derivatives, and integrals.'],
    ['AP Statistics', 'AP', 'Data collection, probability, inference, and conclusions.'],
    ['Statistics', 'High school', 'Distributions, sampling, regression, and study design.'],
    ['Probability', 'High school', 'Counting, conditional probability, and expected value.'],
    ['Arithmetic', 'Middle school', 'Number sense, fractions, decimals, and percents.'],
    ['Consumer Math', 'High school', 'Budgeting, interest, discounts, and everyday numbers.'],
    ['Discrete Math', 'Any', 'Logic, sets, relations, and combinatorics.'],
    ['Linear Algebra', 'Any', 'Vectors, matrices, determinants, and eigenvalues.'],
    ['Multivariable Calculus', 'Any', 'Partial derivatives, gradients, and multiple integrals.'],
    ['Differential Equations', 'Any', 'First-order equations, oscillations, and modeling.'],
    ['Number Theory', 'Any', 'Divisibility, primes, congruences, and proof.'],
    ['MathCounts', 'Middle school', 'Middle-school contest problem solving.'],
    ['Integrated Math 1', 'High school', 'Functions, geometry, and data in a unified course.'],
    ['Integrated Math 2', 'High school', 'Quadratics, similarity, and probability in context.'],
    ['Integrated Math 3', 'High school', 'Polynomials, circles, and trigonometric modeling.'],
  ]),
  ...build('Science', [
    ['Life Science', 'Middle school', 'Cells, body systems, ecosystems, and heredity.'],
    ['Physical Science', 'Middle school', 'Matter, energy, forces, and chemical change.'],
    ['Earth Science', 'High school', 'Geology, weather, climate, and the solar system.'],
    ['Biology', 'High school', 'Cells, DNA, evolution, and ecosystems.'],
    ['AP Biology', 'AP', 'Cellular processes, genetics, evolution, and ecology.'],
    ['Chemistry', 'High school', 'Atoms, bonding, reactions, and stoichiometry.'],
    ['AP Chemistry', 'AP', 'Equilibrium, kinetics, thermodynamics, and electrochemistry.'],
    ['Physics', 'High school', 'Motion, forces, energy, waves, and electricity.'],
    ['AP Physics 1', 'AP', 'Mechanics, energy, momentum, and simple circuits.'],
    ['AP Physics 2', 'AP', 'Fluids, thermodynamics, optics, and modern physics.'],
    ['AP Physics C: Mechanics', 'AP', 'Kinematics, Newtonian dynamics, and calculus-based motion.'],
    ['AP Physics C: Electricity & Magnetism', 'AP', 'Fields, circuits, induction, and Maxwell’s ideas.'],
    ['Environmental Science', 'High school', 'Ecosystems, resources, pollution, and policy.'],
    ['AP Environmental Science', 'AP', 'Earth systems, energy, biodiversity, and human impact.'],
    ['Anatomy & Physiology', 'High school', 'Organ systems, structure, and how the body works.'],
    ['Astronomy', 'High school', 'Stars, planets, galaxies, and the scale of space.'],
    ['Organic Chemistry', 'Any', 'Structure, bonding, reactions, and mechanisms.'],
    ['Microbiology', 'Any', 'Bacteria, viruses, immune response, and lab methods.'],
    ['Genetics', 'High school', 'Inheritance, gene expression, and genetic variation.'],
    ['Marine Biology', 'High school', 'Ocean ecosystems, adaptation, and conservation.'],
    ['Forensic Science', 'High school', 'Evidence, DNA, toxicology, and crime-scene reasoning.'],
    ['Meteorology', 'High school', 'Weather systems, clouds, fronts, and forecasting.'],
    ['Nutrition Science', 'High school', 'Macronutrients, metabolism, and evidence-based health claims.'],
    ['Engineering Physics', 'Any', 'Mechanics, materials, and applied problem solving.'],
  ]),
  ...build('English & Writing', [
    ['Middle School English', 'Middle school', 'Reading, grammar, vocabulary, and clear paragraphs.'],
    ['English 9', 'High school', 'Close reading, composition, and early literary analysis.'],
    ['English 10', 'High school', 'World literature, argument, and textual evidence.'],
    ['English 11: American Literature', 'High school', 'American voices, themes, and analytical writing.'],
    ['English 12: British Literature', 'High school', 'British texts, literary history, and essays.'],
    ['AP English Language & Composition', 'AP', 'Rhetoric, argument, and nonfiction analysis.'],
    ['AP English Literature & Composition', 'AP', 'Poetry, fiction, drama, and literary argument.'],
    ['Literature', 'High school', 'Reading fiction, poetry, and drama closely.'],
    ['Creative Writing', 'Any', 'Character, voice, imagery, and revision.'],
    ['Essay Writing', 'Any', 'Thesis, evidence, structure, and revision.'],
    ['Grammar & Usage', 'Middle school', 'Sentence structure, punctuation, and style.'],
    ['Journalism', 'High school', 'Reporting, interviewing, ethics, and headlines.'],
    ['Speech & Debate', 'High school', 'Argument construction, delivery, and rebuttal.'],
    ['Reading Comprehension', 'Middle school', 'Main idea, inference, evidence, and vocabulary in context.'],
    ['Research & Citation Skills', 'High school', 'Finding sources, evaluating claims, and citing fairly.'],
  ]),
  ...build('History & Social Studies', [
    ['World History', 'High school', 'Civilizations, empires, revolutions, and global connections.'],
    ['US History', 'High school', 'Colonial era through the present, with evidence.'],
    ['AP World History: Modern', 'AP', 'Global networks, empires, and change from 1200 to today.'],
    ['AP US History', 'AP', 'American history, documents, and historical argument.'],
    ['AP European History', 'AP', 'European ideas, states, and societies across centuries.'],
    ['US Government & Civics', 'High school', 'Constitution, branches, rights, and participation.'],
    ['AP US Government & Politics', 'AP', 'Institutions, ideologies, and political behavior.'],
    ['AP Comparative Government & Politics', 'AP', 'Compare political systems across countries.'],
    ['AP Human Geography', 'AP', 'Population, culture, cities, and economic geography.'],
    ['AP Psychology', 'AP', 'Behavior, research methods, and major perspectives.'],
    ['Psychology', 'High school', 'Learning, memory, development, and mental health.'],
    ['Economics', 'High school', 'Scarcity, markets, incentives, and policy.'],
    ['AP Microeconomics', 'AP', 'Consumer choice, firms, and market structures.'],
    ['AP Macroeconomics', 'AP', 'Growth, inflation, unemployment, and policy.'],
    ['Geography', 'Middle school', 'Maps, regions, climate, and human settlement.'],
    ['AP African American Studies', 'AP', 'African American history, culture, and scholarship.'],
  ]),
  ...build('World Languages', [
    ['Spanish 1', 'Middle school', 'Greetings, present tense, and everyday conversation.'],
    ['Spanish 2', 'High school', 'Past tenses, longer conversations, and culture.'],
    ['Spanish 3', 'High school', 'Subjunctive, opinions, and connected writing.'],
    ['Spanish Conversation', 'Any', 'Speak more naturally with guided practice.'],
    ['French 1', 'Middle school', 'Core vocabulary, present tense, and pronunciation.'],
    ['French 2', 'High school', 'Past tenses, daily life, and francophone cultures.'],
    ['French 3', 'High school', 'Subjunctive, nuance, and conversation.'],
    ['Mandarin Chinese 1', 'Middle school', 'Pinyin, tones, characters, and basic phrases.'],
    ['Mandarin Chinese 2', 'High school', 'Sentence patterns, characters, and short dialogues.'],
    ['Japanese 1', 'Middle school', 'Hiragana, katakana, particles, and introductions.'],
    ['Japanese 2', 'High school', 'Verb forms, kanji, and everyday exchange.'],
    ['Korean 1', 'Middle school', 'Hangul, polite endings, and basic conversation.'],
    ['Latin 1', 'High school', 'Grammar, vocabulary, and reading simple prose.'],
    ['American Sign Language Basics', 'Any', 'Fingerspelling, basic signs, and ASL grammar concepts.'],
  ]),
  ...build('Test Prep', [
    ['SAT Math', 'Exam', 'Algebra, advanced math, data, geometry, and trigonometry.'],
    ['SAT Reading & Writing', 'Exam', 'Evidence, craft, expression, and standard conventions.'],
    ['PSAT Math', 'Exam', 'Foundational algebra, problem solving, and geometry.'],
    ['PSAT Reading & Writing', 'Exam', 'Reading, rhetoric, and grammar for the PSAT.'],
    ['ACT Math', 'Exam', 'Preparing for higher math and essential skills.'],
    ['ACT English', 'Exam', 'Production of writing, language knowledge, and conventions.'],
    ['ACT Reading', 'Exam', 'Main ideas, details, and paired passages.'],
    ['ACT Science', 'Exam', 'Data representation, research summaries, and conflicting views.'],
    ['AMC 8', 'Exam', 'Middle-school contest algebra, geometry, and counting.'],
    ['AMC 10', 'Exam', 'Contest problem solving for grades 10 and below.'],
    ['AMC 12', 'Exam', 'Advanced contest algebra, geometry, and number theory.'],
    ['AIME', 'Exam', 'Integer-answer olympiad-style problems.'],
    ['SSAT Upper Level', 'Exam', 'Verbal, reading, and math for upper-level admissions.'],
    ['SSAT Middle Level', 'Exam', 'Verbal, reading, and math for middle-level admissions.'],
    ['ISEE', 'Exam', 'Verbal reasoning, reading, and quantitative reasoning.'],
    ['TACHS', 'Exam', 'Reading, writing, and math for Catholic high school admissions.'],
    ['Academic Decathlon', 'Exam', 'Across-subject review for Decathlon events.'],
    ['Study Skills & Test Strategies', 'Exam', 'Planning, timed practice, and checking your work.'],
  ]),
  ...build('Arts & Music', [
    ['Art History', 'High school', 'Artworks, movements, and visual analysis.'],
    ['AP Art History', 'AP', 'Global art history, context, and comparison.'],
    ['Studio Art', 'High school', 'Projects, critique, and building a portfolio.'],
    ['Drawing & Sketching', 'Any', 'Observation, proportion, shading, and line.'],
    ['Digital Art & Design', 'Any', 'Composition, type, color, and digital tools.'],
    ['Music Theory', 'High school', 'Notes, intervals, chords, and harmony.'],
    ['AP Music Theory', 'AP', 'Aural skills, notation, harmony, and analysis.'],
    ['Music Composition', 'Any', 'Melody, form, arrangement, and revision.'],
    ['Theater & Drama', 'High school', 'Character, scene study, and dramatic structure.'],
    ['Film & Media Studies', 'High school', 'Cinematic language, genre, and criticism.'],
  ]),
  ...build('Computer Science', [
    ['Computer Science Discoveries', 'Middle school', 'Problem solving, coding basics, and how computers work.'],
    ['Computer Science Principles', 'High school', 'Algorithms, data, networks, and impacts of computing.'],
    ['AP Computer Science Principles', 'AP', 'Creative development, data, algorithms, and responsible computing.'],
    ['AP Computer Science A', 'AP', 'Java, objects, arrays, inheritance, and recursion.'],
    ['Python Programming', 'Any', 'Syntax, functions, loops, files, and small projects.'],
    ['JavaScript Programming', 'Any', 'Values, functions, DOM basics, and async code.'],
    ['Java Programming', 'Any', 'Classes, objects, collections, and exceptions.'],
    ['Web Development', 'Any', 'HTML, CSS, JavaScript, accessibility, and responsive layout.'],
    ['Data Structures & Algorithms', 'Any', 'Lists, trees, graphs, sorting, searching, and Big-O.'],
    ['Databases & SQL', 'Any', 'Tables, queries, joins, and schema design.'],
    ['Machine Learning Foundations', 'Any', 'Data, models, training, evaluation, and bias.'],
    ['Cybersecurity Basics', 'Any', 'Threats, passwords, networks, and defensive habits.'],
  ]),
  ...build('Business & Life Skills', [
    ['Personal Finance', 'Any', 'Budgeting, saving, credit, taxes, and smart choices.'],
    ['Accounting', 'Any', 'Debits, credits, statements, and the accounting cycle.'],
    ['Business Management', 'Any', 'Planning, teams, operations, and strategy.'],
    ['Entrepreneurship', 'Any', 'Customer problems, business models, and pitching.'],
    ['Marketing', 'Any', 'Audiences, positioning, campaigns, and ethics.'],
    ['Investing Basics', 'Any', 'Risk, return, diversification, and long-term thinking.'],
    ['College Admissions & Essays', 'Exam', 'Applications, essays, and telling your story honestly.'],
    ['Career Exploration', 'Any', 'Interests, pathways, skills, and informational interviews.'],
    ['Public Speaking', 'Any', 'Structure, delivery, visuals, and question handling.'],
    ['Health & Wellness', 'Middle school', 'Sleep, stress, movement, and reliable health information.'],
    ['Media Literacy', 'Any', 'Check sources, spot persuasion, and evaluate claims.'],
    ['Time Management & Study Habits', 'Any', 'Planning, focus, retrieval practice, and avoiding cramming.'],
    ['Digital Citizenship & Online Safety', 'Middle school', 'Privacy, kindness, and smart choices online.'],
    ['Spreadsheets & Data Skills', 'Any', 'Formulas, charts, cleaning data, and clear tables.'],
  ]),
  ...build('IB & International', [
    ['IB Math: Analysis & Approaches SL', 'IB', 'Functions, calculus, statistics, and proof.'],
    ['IB Math: Analysis & Approaches HL', 'IB', 'Advanced calculus, vectors, complex numbers, and proof.'],
    ['IB Math: Applications & Interpretation SL', 'IB', 'Modeling, statistics, probability, and financial math.'],
    ['IB Math: Applications & Interpretation HL', 'IB', 'Advanced modeling, matrices, and differential equations.'],
    ['IB Physics SL', 'IB', 'Core mechanics, fields, energy, and waves.'],
    ['IB Physics HL', 'IB', 'Additional mechanics, fields, and modern physics.'],
    ['IB Chemistry SL', 'IB', 'Stoichiometry, bonding, energetics, and equilibrium.'],
    ['IB Chemistry HL', 'IB', 'Further organic chemistry, kinetics, and analysis.'],
    ['IB Biology SL', 'IB', 'Cells, genetics, ecology, and human physiology.'],
    ['IB Biology HL', 'IB', 'Additional physiology, genetics, and evolution.'],
    ['IB Environmental Systems & Societies SL', 'IB', 'Systems, biodiversity, resources, and sustainability.'],
    ['IB English A: Language & Literature SL', 'IB', 'Texts, contexts, and guided textual analysis.'],
    ['IB English A: Literature SL', 'IB', 'Close reading, literary genres, and essays.'],
    ['IB History SL', 'IB', 'Prescribed topics, source analysis, and historical argument.'],
    ['IB Economics SL', 'IB', 'Microeconomics, macroeconomics, and global interactions.'],
    ['IB Psychology SL', 'IB', 'Biological, cognitive, and sociocultural approaches.'],
    ['IB Business Management SL', 'IB', 'Business functions, finance, and case analysis.'],
    ['IB Theory of Knowledge', 'IB', 'Knowledge questions, perspectives, and essay planning.'],
    ['IB Computer Science SL', 'IB', 'Computational thinking, Java, and system design.'],
    ['IB Global Politics SL', 'IB', 'Power, rights, development, and peace.'],
    ['IB Geography SL', 'IB', 'Freshwater, oceans, food, and urban environments.'],
    ['IB Spanish B SL', 'IB', 'Language, themes, and text types for Spanish B.'],
    ['IB French B SL', 'IB', 'Language, themes, and text types for French B.'],
    ['IB Chinese B SL', 'IB', 'Language, themes, and text types for Chinese B.'],
    ['IB Visual Arts SL', 'IB', 'Comparative study, process portfolio, and exhibition.'],
    ['IGCSE Mathematics', 'Exam', 'Core and extended algebra, geometry, and data.'],
    ['IGCSE Physics', 'Exam', 'Motion, energy, waves, electricity, and atomic physics.'],
    ['IGCSE Chemistry', 'Exam', 'Particles, reactions, acids, and organic chemistry.'],
    ['IGCSE Biology', 'Exam', 'Cells, transport, genetics, and ecology.'],
    ['A-Level Mathematics', 'Exam', 'Pure mathematics, mechanics, and statistics.'],
  ]),
];

export const SUBJECTS: Subject[] = SUBJECTS_RAW;

export const SUBJECTS_BY_CATEGORY: Record<SubjectCategory, Subject[]> = SUBJECT_CATEGORIES.reduce(
  (acc, category) => {
    acc[category] = SUBJECTS.filter((subject) => subject.category === category);
    return acc;
  },
  {} as Record<SubjectCategory, Subject[]>,
);

export const SUBJECT_COUNT = SUBJECTS.length;

export function getSubjectByName(name: string): Subject | undefined {
  return SUBJECTS.find((subject) => subject.name === name);
}

export function getSubjectBySlug(slug: string): Subject | undefined {
  return SUBJECTS.find((subject) => subject.slug === slug);
}

export interface SubjectFilter {
  query?: string;
  category?: SubjectCategory | 'All';
  level?: SubjectLevel | 'All';
}

export function filterSubjects({ query = '', category = 'All', level = 'All' }: SubjectFilter): Subject[] {
  const q = query.trim().toLowerCase();
  return SUBJECTS.filter((subject) => {
    if (category !== 'All' && subject.category !== category) return false;
    if (level !== 'All' && subject.level !== level) return false;
    if (!q) return true;
    return (
      subject.name.toLowerCase().includes(q) ||
      subject.focus.toLowerCase().includes(q) ||
      subject.category.toLowerCase().includes(q) ||
      subject.level.toLowerCase().includes(q)
    );
  });
}

export const GRADE_LEVELS = [
  'Grade 6',
  'Grade 7',
  'Grade 8',
  'Grade 9',
  'Grade 10',
  'Grade 11',
  'Grade 12',
  'AP / IB',
  'Other',
] as const;

export type GradeLevel = (typeof GRADE_LEVELS)[number];

export function recommendedSubjectForGrade(grade: string): string {
  if (grade === 'Grade 6' || grade === 'Grade 7') return 'Pre-Algebra';
  if (grade === 'Grade 8') return 'Algebra 1';
  if (grade === 'Grade 9') return 'Geometry';
  if (grade === 'Grade 10') return 'Algebra 2';
  if (grade === 'Grade 11') return 'Precalculus';
  if (grade === 'Grade 12') return 'Calculus';
  return 'Algebra 1';
}

export function categoryLabel(category: SubjectCategory): string {
  return category;
}
