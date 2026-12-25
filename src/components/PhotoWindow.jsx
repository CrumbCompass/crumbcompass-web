import PropTypes from 'prop-types';
import { windowPhoto } from './windowPhotos';

const STAR = 'M50 0Q54.5 45.5 100 50Q54.5 54.5 50 100Q45.5 54.5 0 50Q45.5 45.5 50 0Z';

// A bakery window: one photo of a kind of pastry in a frame. Without a photo of that
// kind it shows the brand star, never some other pastry. The photo is decoration, so
// what it shows must also be in the text. `src` is a street photo instead of a pastry. `priority` is for the one big photo of a page.
const PhotoWindow = ({ art = null, name = '', src = null, priority = false, className = '', children }) => {
  const photo = src ? { src, cut: false } : windowPhoto(art, name);
  return (
    <div className={`photo-window on-band on-night ${photo?.cut ? 'photo-window--cut' : ''} ${className}`} data-art={art ?? undefined}>
      {photo
        ? <img src={photo.src} alt="" width={640} height={640} {...(priority ? { fetchPriority: 'high' } : { loading: 'lazy' })} />
        : <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d={STAR} fill="currentColor" /></svg>}
      {children}
    </div>
  );
};

PhotoWindow.propTypes = {
  art: PropTypes.string,
  name: PropTypes.string,
  src: PropTypes.string,
  priority: PropTypes.bool,
  className: PropTypes.string,
  children: PropTypes.node,
};

export default PhotoWindow;
