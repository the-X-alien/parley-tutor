import { useEffect } from 'react';

export function usePageMeta(title: string, description: string): void {
  useEffect(() => {
    document.title = title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    const previousDescription = meta.getAttribute('content') ?? '';
    meta.setAttribute('content', description);

    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      document.head.appendChild(ogTitle);
    }
    const previousOgTitle = ogTitle.getAttribute('content') ?? '';
    ogTitle.setAttribute('content', title);

    return () => {
      meta?.setAttribute('content', previousDescription);
      ogTitle?.setAttribute('content', previousOgTitle);
    };
  }, [title, description]);
}
