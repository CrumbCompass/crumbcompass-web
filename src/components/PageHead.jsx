import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { PASTRY_ART } from './pastryPhotos';
import RatingStar from './RatingStar';

// Top of every inner page. A page about a pastry (`art`, a key of PASTRY_ART) wears that
// pastry's colour and shows it big, or the brand star when we have no picture of it ('other').
// Lists of bakeries pass a `photo` of a shop instead. `loading` keeps the
// room a pastry's head will need. Children sit under the title (intro, score, buttons).
const PageHead = ({ title, back, art, photo, loading = false, children }) => (
  <header className="page-head on-band" data-pastry={photo ? 'shop' : art || undefined} data-loading={loading || undefined}>
    <div className="wrap">
      <div className="page-head-body">
        {back && <Link className="page-head-back" to={back.to}>{back.label}</Link>}
        <h1>{title}</h1>
        {children}
      </div>
      {PASTRY_ART[art] && <img key={art} src={PASTRY_ART[art]} alt="" width={560} height={560} fetchPriority="high" />}
      {photo && <img className="page-head-photo" src={photo} alt="" width={1100} height={1100} fetchPriority="high" />}
      {art && !PASTRY_ART[art] && <span className="page-head-star"><RatingStar /></span>}
    </div>
  </header>
);

PageHead.propTypes = {
  title: PropTypes.node.isRequired,
  back: PropTypes.shape({ to: PropTypes.string.isRequired, label: PropTypes.string.isRequired }),
  art: PropTypes.string,
  photo: PropTypes.string,
  loading: PropTypes.bool,
  children: PropTypes.node,
};

export default PageHead;
