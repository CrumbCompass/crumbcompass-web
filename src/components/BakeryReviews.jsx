import { useRef } from 'react';
import { flushSync } from 'react-dom';
import PropTypes from 'prop-types';
import RateButton from './RateButton';
import ReviewItem from './ReviewItem';
import ReviewSummary from './ReviewSummary';

// The review form stores "Review for <bakery>" when the comment is left empty; nobody wrote that.
const writtenText = (review, bakery) => (review.review === `Review for ${bakery.name}` ? '' : review.review ?? '');

const BakeryReviews = ({ bakery, status, retry, reviews, more, showMore, subScores, summary, formatDate }) => {
  const listRef = useRef(null);

  // The button may be gone after this, so focus moves to the first new review
  const showAndFocus = () => {
    const first = reviews.length;
    flushSync(showMore);
    const item = listRef.current.children[first];
    item.tabIndex = -1;
    item.focus({ preventScroll: true });
  };

  return (
    <section className="bakery-block" aria-labelledby="bakery-reviews">
      <div>
        <h2 id="bakery-reviews">Reviews</h2>
        {subScores.length > 0 && (
          <dl className="bakery-subscores">
            {subScores.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value.toFixed(1)}</dd></div>
            ))}
          </dl>
        )}
        {bakery.imageUrl && <img className="bakery-photo" src={bakery.imageUrl} alt={bakery.name} width={480} height={360} loading="lazy" />}
      </div>
      <div>
        {status === 'loading' && (
          <div className="bakery-rows-loading">
            <p className="visually-hidden" role="status">Loading reviews</p>
            <div className="skeleton" aria-hidden="true" /><div className="skeleton" aria-hidden="true" />
          </div>
        )}
        {status === 'error' && (
          <div role="alert">
            <p>The reviews didn&apos;t load.</p>
            <button type="button" className="btn-link" onClick={retry}>Try again</button>
          </div>
        )}
        {status === 'ready' && reviews.length === 0 && (
          <div className="bakery-first">
            <p>Nobody has reviewed {bakery.name} yet. Been there? Your score is the first.</p>
            <RateButton type="bakery" item={bakery} className="btn btn-secondary">Write the first review</RateButton>
          </div>
        )}
        {status === 'ready' && reviews.length > 0 && (
          <>
            <ReviewSummary summary={summary} formatDate={formatDate} />
            <ul className="row-list" ref={listRef}>
              {reviews.map((review) => (
                <ReviewItem
                  key={review.id}
                  rating={review.overallRating}
                  text={writtenText(review, bakery)}
                  meta={[review.username, formatDate(review.created_at)].filter(Boolean).join(', ')}
                  details={[
                    ['Service', review.serviceRating],
                    ['Price', review.priceRating],
                    ['Atmosphere', review.atmosphereRating],
                    ['Location', review.locationRating],
                  ]}
                />
              ))}
            </ul>
            {more > 0 && (
              <button type="button" className="btn btn-secondary bakery-more" onClick={showAndFocus}>
                Show {more} more {more === 1 ? 'review' : 'reviews'}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
};

BakeryReviews.propTypes = {
  bakery: PropTypes.object.isRequired,
  status: PropTypes.oneOf(['loading', 'error', 'ready']).isRequired,
  retry: PropTypes.func.isRequired,
  reviews: PropTypes.arrayOf(PropTypes.object).isRequired,
  more: PropTypes.number.isRequired,
  showMore: PropTypes.func.isRequired,
  subScores: PropTypes.arrayOf(PropTypes.array).isRequired,
  summary: PropTypes.object,
  formatDate: PropTypes.func.isRequired,
};

export default BakeryReviews;
