import React from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import BrandName from './BrandName';
import { BrandWordmark } from './BrandLogo';

// lucide-react 1.x dropped brand icons, so the Instagram glyph is inlined
// (same geometry as lucide's old icon, ISC licence). Decorative: the link text names it.
const InstagramIcon = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="cc-ft-grid">
        <div>
          <div className="cc-ft-brand" role="img" aria-label="CRUMB. COMPASS"><BrandWordmark height={11} /></div>
          <p className="cc-ft-tag">
            Copenhagen's independent guide to bakeries and pastries. We rate on a
            scale of 1 to 10, because every crumb deserves a fair verdict.
          </p>
        </div>

        <div>
          <div className="cc-ft-h">Explore</div>
          <ul className="cc-ft-ul">
            <li><Link to="/bakery-rankings">Bakery Rankings</Link></li>
            <li><Link to="/product-categories">Product Rankings</Link></li>
          </ul>
        </div>

        <div>
          <div className="cc-ft-h">Connect</div>
          <ul className="cc-ft-ul">
            <li>
              <a href="mailto:crumbcompass@gmail.com">
                <Mail className="cc-ft-icon" /> crumbcompass@gmail.com
              </a>
            </li>
            <li>
              <a href="https://instagram.com/crumbcompass" target="_blank" rel="noopener noreferrer">
                <InstagramIcon className="cc-ft-icon" /> @crumbcompass
              </a>
            </li>
            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
          </ul>
        </div>
      </div>

      <p className="cc-ft-bot">
        &copy; {currentYear} <BrandName /> · Copenhagen's bakery guide · All scores
        user-generated · Not affiliated with any bakery
      </p>
    </footer>
  );
};

export default Footer;
