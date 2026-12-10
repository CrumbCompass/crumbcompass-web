import PropTypes from 'prop-types';

// Brand four-point compass star, used for ratings in place of the old cookie emoji.
// Decorative: the surrounding element carries the accessible rating text.
const STAR = 'M12 1.5 14.2 9.8 22.5 12 14.2 14.2 12 22.5 9.8 14.2 1.5 12 9.8 9.8Z';

const RatingStar = ({ fill = 'full' }) => (
  <span className={`cc-star cc-star--${fill}`} aria-hidden="true">
    <svg viewBox="0 0 24 24" width="1em" height="1em" focusable="false">
      <path d={STAR} />
    </svg>
    {fill === 'half' && (
      <svg className="cc-star-half" viewBox="0 0 24 24" width="1em" height="1em" focusable="false">
        <path d={STAR} />
      </svg>
    )}
  </span>
);

RatingStar.propTypes = {
  fill: PropTypes.oneOf(['full', 'half', 'empty']),
};

export default RatingStar;
