import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../store/UserContext';
import { User, Plus } from 'lucide-react';
import ReviewModal from './ReviewModal';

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
          <Link to="/" className="cc-nav-brand" aria-label="CrumbCompass home">
            {/* C-compass mark (code-drawn stand-in until the final logo files exist).
                Colours come from header.css so the C turns light in dark mode. */}
            <svg className="cc-mark" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
              <path className="cc-mark-c" d="M25.19 8.29A12 12 0 1 0 25.19 23.71" />
              <path className="cc-mark-star" d="M16 8.5 17.4 14.6 23.5 16 17.4 17.4 16 23.5 14.6 17.4 8.5 16 14.6 14.6Z" />
            </svg>
            <span className="cc-nav-wm">CrumbCompass</span>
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
