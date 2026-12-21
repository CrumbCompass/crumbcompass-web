import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useBakeryProfileViewModel } from '../viewmodels/useBakeryProfileViewModel';
import CookieRating from '../components/CookieRatingComponent';
import ReviewModal from '../components/ReviewModal';
import ReviewSummary from '../components/ReviewSummary';
import bakeryLogo from '../assets/bageri-logo.jpeg';
import bakeryHeader from '../assets/storefront.webp';
import BakeryMenuTab from '../components/BakeryMenuTab';
import RatingStar from '../components/RatingStar';
import { useDocumentMeta } from '../seo/useDocumentMeta';

const BakeryProfile = () => {
  const { bakeryName } = useParams();
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  
  // Log component lifecycle for debugging
  useEffect(() => {
    
    // Cleanup on unmount
    return () => {
    };
  }, [bakeryName]);
  
  const {
    bakery,
    pageMeta,
    neighbourhood,
    bakeryProducts,
    bakeryReviews,
    bakeryStats,
    reviewSummary,
    loading,
    error,
    activeTab,
    setActiveTab,
    getTopRatedProducts,
    formatDate
  } = useBakeryProfileViewModel(bakeryName);
  useDocumentMeta(pageMeta);

  const openReviewModal = () => {
    setIsReviewModalOpen(true);
  };

  const closeReviewModal = () => {
    setIsReviewModalOpen(false);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading bakery information for {bakeryName}...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error-message">{error}</p>
        <Link to="/bakery-rankings" className="btn btn-primary">Back to Bakeries</Link>
      </div>
    );
  }

  if (!bakery) {
    return (
      <div className="error-container">
        <p className="error-message">Bakery not found: {bakeryName}</p>
        <Link to="/bakery-rankings" className="btn btn-primary">Back to Bakeries</Link>
      </div>
    );
  }

  // Helper function to render cookie stars
  const renderCookieStars = (rating, size = 'medium') => {
    // Icon row is 5 cookies; backend rating is 1-10, so halve for the icon count only
    const displayRating = rating / 2;
    const fullCookies = Math.floor(displayRating);
    const hasHalfCookie = displayRating % 1 >= 0.5;
    const emptyCookies = 5 - fullCookies - (hasHalfCookie ? 1 : 0);
    
    const sizeClass = size === 'large' ? 'cookie-large' : 
                     size === 'small' ? 'cookie-small' : '';
    
    return (
      <div className={`cookie-display ${sizeClass}`} role="img" aria-label={`Rated ${Math.round(rating * 10) / 10} out of 10`}>
        {Array(fullCookies).fill().map((_, i) => (
          <RatingStar key={`full-${i}`} fill="full" />
        ))}
        {hasHalfCookie && (
          <RatingStar fill="half" />
        )}
        {Array(emptyCookies).fill().map((_, i) => (
          <RatingStar key={`empty-${i}`} fill="empty" />
        ))}
      </div>
    );
  };

  const ratings = bakeryStats?.ratings || {
    overall: 0,
    service: 0,
    price: 0,
    atmosphere: 0,
    location: 0
  };

  const reviewCount = bakeryStats?.review_count || bakeryReviews.length || 0;
  const bakeryImageUrl = bakery.imageUrl || bakeryHeader;
  const bakeryLogoUrl = bakery.logoUrl || bakeryLogo;

  return (
    <div className="bakery-profile-container">
      <div className="bakery-header" style={{ backgroundImage: `url(${bakeryImageUrl})` }}>
        <div className="bakery-header-overlay">
          <div className="bakery-logo-container">
            <img
              src={bakeryLogoUrl}
              alt={`${bakery.name} logo`}
              className="bakery-logo"
              width={90}
              height={90}
            />
          </div>
        </div>
      </div>

      <div className="bakery-content">
        <div className="bakery-info-header">
          <div className="bakery-title-section">
            <h1>{bakery.name}</h1>
            <p className="bakery-address">{bakery.address}</p>
            {neighbourhood && (
              <p className="neighbourhood-link">
                <Link to={neighbourhood.path}>More bakeries in {neighbourhood.name}</Link>
              </p>
            )}
            
            <div className="bakery-rating-summary">
              <span className="bakery-rating-value">{(ratings.overall || 0).toFixed(1)}</span>
              {renderCookieStars(ratings.overall || 0)}
              <span className="bakery-review-count">({reviewCount} reviews)</span>
            </div>
          </div>
          
          <div className="bakery-actions">
            <button className="btn btn-primary" onClick={openReviewModal}>Write a Review</button>
          </div>
        </div>

        <div className="bakery-tabs">
          <button 
            className={`tab-button ${activeTab === 'about' ? 'active' : ''}`}
            onClick={() => setActiveTab('about')}
          >
            About
          </button>
          <button 
            className={`tab-button ${activeTab === 'menu' ? 'active' : ''}`}
            onClick={() => setActiveTab('menu')}
          >
            Menu
          </button>
          <button 
            className={`tab-button ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'about' && (
            <div className="about-section">
              <div className="about-info">
                <h2>About {bakery.name}</h2>
                <p className="bakery-description">
                  {bakery.description || 
                    `${bakery.name} is a quality bakery located at ${bakery.streetName || 'an unknown street'} offering a range of delicious baked goods and pastries. Visit us to experience authentic Danish baking.`}
                </p>
                
                <div className="bakery-details">
                  <div className="ratings-section">
                  <h3>Detailed Ratings</h3>
                  <div className="rating-details">
                    {/* Define your own order of rating keys */}
                    {['overall', 'service', 'price', 'atmosphere', 'location'].map(key => (
                      <div key={key} className="rating-item">
                        <span className="rating-label">{key.charAt(0).toUpperCase() + key.slice(1)}:</span>
                        <CookieRating rating={ratings[key]} max={5} disabled={true} />
                      </div>
                    ))}
                  </div>
                </div>
                </div>
              </div>
              
              <div className="most-popular-section">
                <h3>Most Popular Items</h3>
                <div className="popular-items">
                  {getTopRatedProducts().length > 0 ? (
                    getTopRatedProducts().map(product => (
                      <Link to={`/product/${product.id}`} key={product.id} className="popular-item">
                        <div className="popular-item-img-placeholder"></div>
                        <div className="popular-item-info">
                          <h4>{product.name}</h4>
                          <div className="popular-item-rating">
                            <span>{(product.rating || product.average_rating || 0).toFixed(1)}</span>
                            {renderCookieStars(product.rating || product.average_rating || 0, 'small')}
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <p>No products available for this bakery yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'menu' && (
            <BakeryMenuTab 
              bakeryProducts={bakeryProducts} 
              bakeryName={bakery.name} 
            />
          )}

          {activeTab === 'reviews' && (
            <div className="reviews-section">
              <h2>Customer Reviews</h2>
              
              <div className="reviews-summary">
                <div className="reviews-total">
                  <span className="large-rating">{(ratings.overall || 0).toFixed(1)}</span>
                  {renderCookieStars(ratings.overall || 0, 'large')}
                  <span className="total-reviews">{reviewCount} reviews</span>
                </div>
              </div>

              <ReviewSummary summary={reviewSummary} formatDate={formatDate} />
              
              <div className="reviews-list">
                {bakeryReviews.length > 0 ? (
                  bakeryReviews.map(review => (
                    <div key={review.id} className="review-card">
                      <div className="review-header">
                        {/* Debug the username property if it's still not showing */}
                        {/* Try to access username using all possible property paths */}
                        <span className="reviewer-name">
                          {review.username || (review.user && review.user.username) || 'Anonymous'}
                        </span>
                        <span className="review-date">{formatDate(review.created_at)}</span>
                      </div>
                      
                      <div className="review-rating">
                        {renderCookieStars(review.overallRating || 0)}
                      </div>
                      
                      <p className="review-text">{review.review}</p>
                    </div>
                  ))
                ) : (
                  <p>No reviews yet. Be the first to review this bakery!</p>
                )}
                
                {bakeryReviews.length > 0 && (
                  <button className="btn btn-secondary load-more">Load More Reviews</button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      <ReviewModal 
        isOpen={isReviewModalOpen} 
        onClose={closeReviewModal}
        initialReviewType="bakery"
        initialSelectedItem={bakery}
      />
    </div>
  );
};

export default BakeryProfile;