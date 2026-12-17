type DoodleKind =
  | 'ai'
  | 'voice'
  | 'math'
  | 'sat'
  | 'act'
  | 'subjects'
  | 'pricing'
  | 'research'
  | 'safety'
  | 'about'
  | 'custom';

const COLLAGE: Record<DoodleKind, string> = {
  ai: '/images/collage-student.webp',
  voice: '/images/collage-listening.webp',
  math: '/images/collage-tutor.webp',
  sat: '/images/collage-student.webp',
  act: '/images/collage-student.webp',
  subjects: '/images/collage-tutor.webp',
  pricing: '/images/collage-listening.webp',
  research: '/images/collage-student.webp',
  safety: '/images/collage-family.webp',
  about: '/images/collage-tutor.webp',
  custom: '/images/collage-tutor.webp',
};

/**
 * Paper-collage hero art, made from Parley's own original illustrations.
 * The cutout images sit on white, so CSS blends them onto the pastel brush
 * stroke behind the hero with `mix-blend-mode: multiply`.
 */
export function PageDoodle({ kind }: { kind: DoodleKind }) {
  return (
    <div className={`hero-collage hero-collage--${kind}`} aria-hidden="true">
      <img src={COLLAGE[kind]} alt="" />
    </div>
  );
}
