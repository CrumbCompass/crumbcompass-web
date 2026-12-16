import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../store/UserContext';
import { User, Plus } from 'lucide-react';
import ReviewModal from './ReviewModal';
import { BrandSymbol, BrandWordmark } from './BrandLogo';

const NavBar = () => {
  const { currentUser } = useUser();
  const location = useLocation();
  const navigate = useNavigate();
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const openReviewModal = () => {
    if (!currentUser) {
      navigate('/login', {
        state: {
          from: location.pathname,
          reviewIntent: true
        }
      });
    } else {
      setIsReviewModalOpen(true);
    }
  };

  const closeReviewModal = () => {
    setIsReviewModalOpen(false);
  };

  // Determine profile path based on user role
  const getProfilePath = () => {
    if (currentUser && currentUser.isAdmin) {
      return '/admin-dashboard';
    }
    return '/profile';
  };

  return (
    <header className="app-header">
      <nav className="cc-nav" aria-label="Main navigation">
        <div className="cc-nav-inner">
          <Link to="/" className="cc-nav-brand" aria-label="CRUMB. COMPASS home">
            <BrandSymbol />
            <BrandWordmark />
          </Link>

          <ul className="cc-nav-links">
            <li><Link to="/bakery-rankings">Bakery Rankings</Link></li>
            <li><Link to="/product-categories">Product Rankings</Link></li>
          </ul>

          <div className="cc-nav-r">
            {currentUser ? (
              <>
                <button onClick={openReviewModal} className="cc-btn-si" type="button">
                  <Plus size={15} />
                  <span>Review</span>
                </button>
                <Link
                  to={getProfilePath()}
                  className="cc-nav-icon"
                  title={currentUser.isAdmin ? "Admin Dashboard" : "View Profile"}
                  aria-label={currentUser.isAdmin ? "Admin Dashboard" : "View Profile"}
                >
                  <User size={18} />
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="cc-nav-login">Log in</Link>
                <button onClick={openReviewModal} className="cc-btn-si" type="button">
                  <Plus size={15} />
                  <span>Review</span>
                </button>
                <Link to="/signup" className="cc-btn-si cc-btn-si--solid">Sign up</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Connected Review Modal */}
      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={closeReviewModal}
      />
    </header>
  );
};

export default NavBar;
