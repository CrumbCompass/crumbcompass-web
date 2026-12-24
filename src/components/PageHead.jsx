import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import Plate from './Plate';

// Cobalt band at the top of every inner page. `plate` crops a plate into the
// right edge: { art, rim }. Children sit under the title (intro, score, buttons).
const PageHead = ({ title, back, plate, children }) => (
  <header className={`page-head on-cobalt ${plate ? 'page-head--plate' : ''}`}>
    <div className="wrap">
      <div className="page-head-body">
        {back && <Link className="page-head-back" to={back.to}>{back.label}</Link>}
        <h1>{title}</h1>
        {children}
      </div>
      {plate && <Plate {...plate} />}
    </div>
  </header>
);

PageHead.propTypes = {
  title: PropTypes.node.isRequired,
  back: PropTypes.shape({ to: PropTypes.string.isRequired, label: PropTypes.string.isRequired }),
  plate: PropTypes.shape({ art: PropTypes.string, rim: PropTypes.string }),
  children: PropTypes.node,
};

export default PageHead;
