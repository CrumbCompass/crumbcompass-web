import { Link } from 'react-router-dom';
import BrandName from './BrandName';
import { BrandSymbol, BrandWordmark } from './BrandLogo';
import ThemeToggle from './ThemeToggle';
import { useUser } from '../store/UserContext';

const Footer = () => {
  const { currentUser } = useUser();

  return (
    <footer className="app-footer on-band on-night">
      <div className="wrap cc-ft-grid">
        <div>
          <div className="cc-ft-brand" role="img" aria-label="CRUMB. COMPASS"><BrandSymbol /><BrandWordmark /></div>
          <p>Scores come from the people who use the site. We are not affiliated with any bakery.</p>
        </div>
        <ul>
          <li><Link to="/bakery-rankings">Bakeries</Link></li>
          <li><Link to="/product-categories">Pastries</Link></li>
          <li>{currentUser ? <Link to="/profile">Your profile</Link> : <Link to="/signup">Create account</Link>}</li>
        </ul>
        <ul>
          <li><a href="mailto:support@crumbcompass.dk">support@crumbcompass.dk</a></li>
          <li><a href="https://instagram.com/crumbcompass" target="_blank" rel="noopener noreferrer">Instagram</a></li>
          <li><a href="mailto:support@crumbcompass.dk?subject=[Bug Report]">Report a problem</a></li>
        </ul>
        <ul>
          <li><Link to="/privacy-policy">Privacy policy</Link></li>
          <li><Link to="/photo-credits">Photo credits</Link></li>
          <li><ThemeToggle /></li>
        </ul>
      </div>
      <p className="wrap cc-ft-bot">&copy; {new Date().getFullYear()} <BrandName />, Copenhagen</p>
    </footer>
  );
};

export default Footer;
