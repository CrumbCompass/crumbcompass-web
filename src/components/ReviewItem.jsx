import PropTypes from 'prop-types';
import Score from './Score';

// One review in a list. `details` holds the optional sub-scores: [['Service', 8], ...].
const ReviewItem = ({ rating, title = null, meta = '', text = '', details = [], children = null }) => {
  const scored = details.filter(([, value]) => value > 0);
  return (
    <li className="review-item">
      <Score value={rating} digits={0} />
      <div>
        {title && <h3>{title}</h3>}
        {text && <p className="review-item-text">{text}</p>}
        {scored.length > 0 && (
          <dl>{scored.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        )}
        {meta && <p className="review-item-meta">{meta}</p>}
        {children}
      </div>
    </li>
  );
};

ReviewItem.propTypes = {
  rating: PropTypes.number,
  title: PropTypes.node,
  meta: PropTypes.node,
  text: PropTypes.string,
  details: PropTypes.arrayOf(PropTypes.array),
  children: PropTypes.node,
};

export default ReviewItem;
