import PropTypes from 'prop-types';
import { PASTRY_ART } from './pastryPhotos';

// Log in, sign up and the password pages: title and form together, a pastry beside them
// when there is room.
const AuthPage = ({ title, intro = null, children }) => (
  <div className="auth wrap">
    <div className="narrow">
      <h1>{title}</h1>
      {intro && <p className="auth-intro">{intro}</p>}
      {children}
    </div>
    <div className="auth-picture" data-pastry="raspberry" aria-hidden="true">
      <img src={PASTRY_ART.snegle} alt="" width={560} height={560} loading="lazy" />
    </div>
  </div>
);

AuthPage.propTypes = {
  title: PropTypes.string.isRequired,
  intro: PropTypes.node,
  children: PropTypes.node.isRequired,
};

export default AuthPage;
