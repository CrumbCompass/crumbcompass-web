import cardamom from '../assets/photos/knots.webp';
import cookie from '../assets/cat-cookie.webp';
import croissant from '../assets/cat-croissant.webp';
import snegle from '../assets/cat-kanelsnegl.webp';
import sourdough from '../assets/cat-sourdough.webp';
import tebirkes from '../assets/cat-tebirkes.webp';
import { PASTRY_ART } from './pastryPhotos';

// Photos for the windows, by pastry key (models/catalogue.js). Rye bread and
// spandauer only have a cut-out.
const PHOTOS = { cardamom, croissant, snegle, sourdough };
const BY_NAME = [[/birkes/i, tebirkes], [/cookie|chocolate chunk/i, cookie]];

// { src, cut } for a pastry key or a kind's name; null when no photo shows that kind.
export const windowPhoto = (art, name = '') => {
  const src = PHOTOS[art] ?? BY_NAME.find(([word]) => word.test(name))?.[1];
  if (src) return { src, cut: false };
  return PASTRY_ART[art] ? { src: PASTRY_ART[art], cut: true } : null;
};
