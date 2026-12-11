import { useEffect } from 'react';
import { headTags, serializeJsonLd } from './meta';

// Keeps <title>, meta description, canonical, Open Graph and JSON-LD in step
// with the current page during client-side navigation. Prerendered pages ship
// the same tags in their HTML (scripts/prerender.mjs); every managed tag
// carries data-seo so this hook can replace them without duplicating.
//
// Pass null while the page's data is still loading to leave the tags alone.
export const useDocumentMeta = (meta) => {
  const key = meta ? JSON.stringify(meta) : null;

  useEffect(() => {
    if (!key) return;
    const current = JSON.parse(key);
    const { head } = document;

    document.title = current.title;
    head.querySelectorAll('[data-seo]').forEach((el) => el.remove());

    for (const [tagName, attrs] of headTags(current)) {
      const el = document.createElement(tagName);
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      el.setAttribute('data-seo', '');
      head.append(el);
    }

    if (current.jsonLd) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = serializeJsonLd(current.jsonLd);
      script.setAttribute('data-seo', '');
      head.append(script);
    }
  }, [key]);
};

export default useDocumentMeta;
