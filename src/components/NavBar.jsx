import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Search, User } from 'lucide-react';
import { useUser } from '../store/UserContext';
import { BrandSymbol, BrandWordmark } from './BrandLogo';
import Modal from './Modal';
import RateButton from './RateButton';
import SearchPanel from './SearchPanel';

const NavBar = () => {
  const { currentUser } = useUser();
  const [searchOpen, setSearchOpen] = useState(false);
  const account = currentUser?.isAdmin
    ? { to: '/admin-dashboard', label: 'Admin Dashboard' }
    : { to: '/profile', label: 'View Profile' };

  return (
    <header className="app-header on-cobalt">
      <nav className="cc-nav" aria-label="Main navigation">
        <Link to="/" className="cc-nav-brand" aria-label="CRUMB. COMPASS home">
          <BrandSymbol />
          <BrandWordmark />
        </Link>

        <ul className="cc-nav-links">
          <li><NavLink to="/bakery-rankings">Bakeries</NavLink></li>
          <li><NavLink to="/product-categories">Pastries</NavLink></li>
        </ul>

        <div className="cc-nav-r">
          <button type="button" className="cc-nav-icon" aria-label="Search" onClick={() => setSearchOpen(true)}>
            <Search size={21} aria-hidden="true" />
          </button>
          {currentUser ? (
            <Link to={account.to} className="cc-nav-icon" title={account.label} aria-label={account.label}>
              <User size={21} aria-hidden="true" />
            </Link>
          ) : (
            <Link to="/login" className="cc-nav-login">Log in</Link>
          )}
          <RateButton className="btn cc-nav-rate"><span>Rate<span className="cc-nav-rate-more"> a pastry</span></span></RateButton>
        </div>
      </nav>

      <Modal isOpen={searchOpen} onClose={() => setSearchOpen(false)} title="Search">
        <SearchPanel onNavigate={() => setSearchOpen(false)} />
      </Modal>
    </header>
  );
};

export default NavBar;
