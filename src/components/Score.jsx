import PropTypes from 'prop-types';

// A score out of 10. No reviews means "Not rated yet", never 0.0.
const Score = ({ value = null, large = false }) =>
  typeof value === 'number' && value > 0 ? (
    <span className={`score ${large ? 'score--lg' : ''}`}>
      {value.toFixed(1)}<span className="visually-hidden"> out of 10</span>
    </span>
  ) : (
    <span className="score score--none">Not rated yet</span>
  );

Score.propTypes = { value: PropTypes.number, large: PropTypes.bool };

export default Score;
