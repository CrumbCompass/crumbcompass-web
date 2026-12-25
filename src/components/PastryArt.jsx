import PropTypes from 'prop-types';
import { PASTRY_ART } from './pastryPhotos';
import RatingStar from './RatingStar';

// Small picture of a pastry. Without a matching picture it shows the brand star:
// a photo of some other pastry would be wrong.
const PastryArt = ({ art = null, size = 84 }) =>
  PASTRY_ART[art] ? (
    <img src={PASTRY_ART[art]} alt="" width={size} height={size} loading="lazy" decoding="async" />
  ) : (
    <span className="art-star" style={{ width: size, height: size }}><RatingStar fill="full" /></span>
  );

PastryArt.propTypes = { art: PropTypes.string, size: PropTypes.number };

export default PastryArt;
