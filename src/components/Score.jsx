import PropTypes from 'prop-types';

// A score out of 10. No reviews means "Not rated yet", never 0.0. One person's score
// is a whole number (`digits={0}`); an average has a decimal.
const Score = ({ value = null, large = false, digits = 1 }) =>
  typeof value === 'number' && value > 0 ? (
    <span className={`score ${large ? 'score--lg' : ''}`}>
      {value.toFixed(digits)}<span className="visually-hidden"> out of 10</span>
    </span>
  ) : (
    <span className="score score--none">Not rated yet</span>
  );

Score.propTypes = { value: PropTypes.number, large: PropTypes.bool, digits: PropTypes.number };

export default Score;
