import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../store/UserContext';
import { User, Plus } from 'lucide-react';
import ReviewModal from './ReviewModal';

const NavBar = () => {
  const { currentUser, logout } = useUser();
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
          <Link to="/" className="cc-nav-brand" aria-label="CrumbCompass home">
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
              <circle cx="15" cy="15" r="13.5" fill="#FBF3E2" stroke="#D99A4E" strokeWidth="1.5" />
              <path d="M15 4 L16.8 14 15 26 13.2 14Z" fill="#D99A4E" />
              <path d="M4 15 L14 13.2 26 15 14 16.8Z" fill="rgba(156,90,44,.42)" />
              <circle cx="15" cy="15" r="2.5" fill="#9C5A2C" />
              <circle cx="15" cy="4.5" r="1.3" fill="#D99A4E" />
            </svg>
            <span className="cc-nav-wm">Crumb<span>Compass</span></span>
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
