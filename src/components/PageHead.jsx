import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import Plate from './Plate';

// Band at the top of every inner page. `art` is the pastry to picture (a key of
// PASTRY_ART). Children sit under the title (intro, score, buttons).
const PageHead = ({ title, back, art, children }) => (
  <header className={`page-head on-band ${art ? 'page-head--plate' : ''}`}>
    <div className="wrap">
      <div className="page-head-body">
        {back && <Link className="page-head-back" to={back.to}>{back.label}</Link>}
        <h1>{title}</h1>
        {children}
      </div>
      {art && <Plate art={art} />}
    </div>
  </header>
);

PageHead.propTypes = {
  title: PropTypes.node.isRequired,
  back: PropTypes.shape({ to: PropTypes.string.isRequired, label: PropTypes.string.isRequired }),
  art: PropTypes.string,
  children: PropTypes.node,
};

export default PageHead;
