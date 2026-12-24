import { useState } from 'react';
import { Link } from 'react-router-dom';

const read = () => {
  try { return localStorage.getItem('cookiesAccepted'); } catch { return null; }
};

// We only store what the site needs to work, so this informs; there is nothing to refuse.
const CookieBanner = () => {
  const [visible, setVisible] = useState(() => !read());
  if (!visible) return null;

  const dismiss = () => {
    try { localStorage.setItem('cookiesAccepted', 'true'); } catch { /* private mode: it shows again next visit */ }
    setVisible(false);
  };

  return (
    <section className="cookie-banner" aria-label="Cookie notice">
      <p>We only store what the site needs to work. <Link to="/privacy-policy">Read more</Link></p>
      <button type="button" className="btn btn-sm" onClick={dismiss}>Got it</button>
    </section>
  );
};

export default CookieBanner;
