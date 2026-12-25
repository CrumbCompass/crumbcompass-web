import PropTypes from 'prop-types';
import RatingStar from './RatingStar';

// Read-only row of brand stars. Scores are out of 10 and one star is worth two.
// To let someone pick a score, use RatingComponent.jsx.
const fillOf = (stars, index) => (stars >= index + 1 ? 'full' : stars >= index + 0.5 ? 'half' : 'empty');

const CookieRating = ({ rating = 0, max = 5, showValue = true }) => (
  <div className="cookie-rating" role="img" aria-label={rating > 0 ? `${rating} out of 10` : 'Not rated yet'}>
    {Array.from({ length: max }, (_, i) => <RatingStar key={i} fill={fillOf(rating / 2, i)} />)}
    {showValue && rating > 0 && <span className="rating-value">{rating}/10</span>}
  </div>
);

CookieRating.propTypes = { rating: PropTypes.number, max: PropTypes.number, showValue: PropTypes.bool };

export default CookieRating;
