import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Instagram } from 'lucide-react';
import BrandName from './BrandName';
import { BrandWordmark } from './BrandLogo';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="cc-ft-grid">
        <div>
          <div className="cc-ft-brand" role="img" aria-label="CRUMB.COMPASS"><BrandWordmark height={11} /></div>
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
                <Instagram className="cc-ft-icon" /> @crumbcompass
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
