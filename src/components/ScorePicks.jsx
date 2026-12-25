import { useState } from 'react';
import PropTypes from 'prop-types';
import ReviewModal from './ReviewModal';

const SCORES = Array.from({ length: 10 }, (_, i) => i + 1);

// Ten score buttons. One tap opens the review dialog with that score filled in, for `item` if given.
const ScorePicks = ({ type = 'product', item = null }) => {
  const [score, setScore] = useState(null);
  return (
    <>
      <div className="score-picks" role="group" aria-label="Your score">
        {SCORES.map((n) => <button key={n} type="button" aria-label={`Give it ${n} out of 10`} onClick={() => setScore(n)}>{n}</button>)}
      </div>
      <ReviewModal isOpen={score !== null} onClose={() => setScore(null)} initialReviewType={type} initialSelectedItem={item} score={score ?? undefined} />
    </>
  );
};

ScorePicks.propTypes = { type: PropTypes.oneOf(['product', 'bakery']), item: PropTypes.object };

export default ScorePicks;
