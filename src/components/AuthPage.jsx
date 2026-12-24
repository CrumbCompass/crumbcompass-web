import PropTypes from 'prop-types';
import PageHead from './PageHead';
import Plate from './Plate';

// Log in, sign up and the password pages: a narrow form with a cropped plate beside it.
const AuthPage = ({ title, intro = null, art = 'cardamom', children }) => (
  <>
    <PageHead title={title}>{intro && <p>{intro}</p>}</PageHead>
    <div className="wrap section--tight auth-page">
      <div className="narrow">{children}</div>
      <div className="auth-plate"><Plate art={art} /></div>
    </div>
  </>
);

AuthPage.propTypes = {
  title: PropTypes.string.isRequired,
  intro: PropTypes.node,
  art: PropTypes.string,
  children: PropTypes.node.isRequired,
};

export default AuthPage;
