import { Link } from 'react-router-dom';
import RatingStar from './RatingStar';

const ReviewCard = ({ review, formatDate, handleDeleteReview, loading }) => {
  // Helper function to format names for URLs
  const formatNameForUrl = (name) => {
    if (!name) return '';
    return name.toLowerCase().replace(/\s+/g, '-');
  };

  // Helper to render cookie rating display
  const renderCookieRating = (rating) => {
    const displayRating = rating / 2; // Icon row is 5 cookies; rating is on the 1-10 scale
    const fullCookies = Math.floor(displayRating);
    const hasHalfCookie = displayRating % 1 >= 0.5;
    const emptyCookies = 5 - fullCookies - (hasHalfCookie ? 1 : 0);
    
    return (
      <div className="cookie-display cookie-small" role="img" aria-label={`Rated ${Math.round(rating * 10) / 10} out of 10`}>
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

  return (
    <div className="review-card">
      <div className="review-header">
        <div className="review-title-section">
          {/* Product/Bakery Name as Link */}
          {review.type === 'bakery' ? (
            <Link 
              to={`/bakery/${encodeURIComponent(formatNameForUrl(review.itemName))}`} 
              className="review-item-name"
            >
              {review.itemName}
            </Link>
          ) : (
            <Link 
              to={`/product/${review.itemId}`} 
              className="review-item-name"
            >
              {review.itemName}
            </Link>
          )}
          
          {/* Bakery Name for Product Reviews */}
          {review.type === 'product' && review.bakeryName && (
            <Link 
              to={`/bakery/${encodeURIComponent(formatNameForUrl(review.bakeryName))}`}
              className="review-bakery-name"
            >
              {review.bakeryName}
            </Link>
          )}
        </div>
        
        <span className="review-type-badge">
          {review.type === 'bakery' ? 'Bakery' : 'Product'}
        </span>
      </div>
      
      <div className="review-rating-row">
        <div className="rating-value">{review.rating.toFixed(1)}</div>
        {renderCookieRating(review.rating)}
        <div className="review-date">{formatDate(review.date)}</div>
      </div>
      
      <p className="review-comment">{review.comment}</p>
      
      <div className="review-actions">
        <button 
          className="review-action-btn edit-btn"
          aria-label="Edit review"
        >
          Edit
        </button>
        <button 
          className="review-action-btn delete-btn"
          onClick={() => handleDeleteReview(review.id, review.type)}
          disabled={loading}
          aria-label="Delete review"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default ReviewCard;