import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { PASTRIES } from '../models/catalogue';
import PhotoWindow from './PhotoWindow';

// The open window and the next two in the street
const windowsFrom = (art) => {
  const start = PASTRIES.findIndex((p) => p.key === art);
  return [0, 1, 2].map((i) => PASTRIES[(start + i) % PASTRIES.length].key);
};

// Top of every inner page. `art` is the pastry to picture (a key of PASTRIES); pages about
// a street of bakeries pass three `photos` instead.
// Children sit under the title (intro, score, buttons).
const PageHead = ({ title, back, art, photos, children }) => (
  <header className={`page-head on-band ${art || photos ? 'page-head--art' : ''}`}>
    <div className="wrap">
      <div className="page-head-body">
        {back && <Link className="page-head-back" to={back.to}>{back.label}</Link>}
        <h1>{title}</h1>
        {children}
      </div>
      {(art || photos) && (
        <div className="page-head-windows" key={art} aria-hidden="true">
          {photos
            ? photos.map((src, i) => <PhotoWindow key={src} src={src} priority={i === 0} />)
            : windowsFrom(art).map((key, i) => <PhotoWindow key={key} art={key} priority={i === 0} />)}
        </div>
      )}
    </div>
  </header>
);

PageHead.propTypes = {
  title: PropTypes.node.isRequired,
  back: PropTypes.shape({ to: PropTypes.string.isRequired, label: PropTypes.string.isRequired }),
  art: PropTypes.string,
  photos: PropTypes.arrayOf(PropTypes.string),
  children: PropTypes.node,
};

export default PageHead;
