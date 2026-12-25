import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { PASTRY_ART } from './pastryPhotos';

// Top of every inner page. A page about a pastry (`art`, a key of PASTRY_ART) wears that
// pastry's colour and shows it big. Children sit under the title (intro, score, buttons).
const PageHead = ({ title, back, art, children }) => (
  <header className="page-head on-band" data-pastry={art || undefined}>
    <div className="wrap">
      <div className="page-head-body">
        {back && <Link className="page-head-back" to={back.to}>{back.label}</Link>}
        <h1>{title}</h1>
        {children}
      </div>
      {PASTRY_ART[art] && <img key={art} src={PASTRY_ART[art]} alt="" width={560} height={560} fetchPriority="high" />}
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
