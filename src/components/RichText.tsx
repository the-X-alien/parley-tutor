import { useEffect, useMemo, useState } from 'react';
import { renderRichText, type KatexLike } from '../lib/richText';

let cachedKatex: KatexLike | null = null;
let katexPromise: Promise<KatexLike | null> | null = null;

export function loadKatex(): Promise<KatexLike | null> {
  if (cachedKatex) return Promise.resolve(cachedKatex);
  if (!katexPromise) {
    katexPromise = Promise.all([import('katex'), import('katex/dist/katex.min.css')])
      .then(([module]) => {
        const candidate = (module as unknown as { default?: KatexLike }).default ?? (module as unknown as KatexLike);
        cachedKatex = candidate;
        return candidate;
      })
      .catch(() => null);
  }
  return katexPromise;
}

export function preloadKatex(): void {
  void loadKatex();
}

export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const [katex, setKatex] = useState<KatexLike | null>(cachedKatex);

  useEffect(() => {
    if (cachedKatex) {
      setKatex(cachedKatex);
      return;
    }
    let active = true;
    void loadKatex().then((loaded) => {
      if (active && loaded) setKatex(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const html = useMemo(() => renderRichText(text, katex), [text, katex]);
  return <div className={`rich-text ${className}`.trim()} dangerouslySetInnerHTML={{ __html: html }} />;
}
