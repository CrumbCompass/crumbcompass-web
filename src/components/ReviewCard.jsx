import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import ReviewItem from './ReviewItem';
import { bakeryPath, productPath } from '../seo/meta';
import { SUB_SCORES } from '../models/reviewForm';

const HELD = {
  pending: 'Not public yet: an admin checks it first.',
  rejected: 'Hidden by an admin.',
};

// One of your own reviews on the profile page
const ReviewCard = ({ review, date, onDelete }) => {
  const { type, itemId, itemName, bakeryName, rating, comment, rawReview } = review;
  return (
    <ReviewItem
      rating={rating}
      title={<Link to={type === 'bakery' ? bakeryPath(itemName) : productPath(itemId)}>{itemName}</Link>}
      text={comment?.trim()}
      details={SUB_SCORES[type].map(([field, label]) => [label, rawReview[field]])}
      meta={[type === 'bakery' ? 'Bakery' : bakeryName || 'Pastry', date].filter(Boolean).join(', ')}
    >
      {HELD[rawReview.status] && <p className="own-review-held">{HELD[rawReview.status]}</p>}
      <button type="button" className="btn-link" onClick={onDelete}>
        Delete<span className="visually-hidden"> your review of {itemName}</span>
      </button>
    </ReviewItem>
  );
};

ReviewCard.propTypes = {
  review: PropTypes.object.isRequired,
  date: PropTypes.string,
  onDelete: PropTypes.func.isRequired,
};

export default ReviewCard;
