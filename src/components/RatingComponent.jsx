import { useId } from 'react';
import PropTypes from 'prop-types';

const SCORES = Array.from({ length: 10 }, (_, i) => i + 1);

// The 1 to 10 score: a radio group, so one tap or the arrow keys pick a number.
const RatingComponent = ({ value = null, onChange, label = 'Your score', error = '' }) => {
  const id = useId();
  return (
    <fieldset className="score-pick" aria-describedby={error ? `${id}-error` : `${id}-hint`}>
      <legend>{label}</legend>
      <div className="score-pick-head">
        <p className="score-pick-value" aria-hidden="true" key={value}>{value ?? '?'}</p>
        <p className="form-hint" id={`${id}-hint`}>1 is poor, 10 is the best you&apos;ve had.</p>
      </div>
      <div className="score-pick-row">
        {SCORES.map((score) => (
          <label key={score}>
            <input
              type="radio"
              name={id}
              value={score}
              checked={value === score}
              onChange={() => onChange(score)}
              aria-invalid={error ? true : undefined}
            />
            <span>{score}</span>
          </label>
        ))}
      </div>
      {error && <p className="error-text" id={`${id}-error`} role="alert">{error}</p>}
    </fieldset>
  );
};

RatingComponent.propTypes = {
  value: PropTypes.number,
  onChange: PropTypes.func.isRequired,
  label: PropTypes.string,
  error: PropTypes.string,
};

export default RatingComponent;
