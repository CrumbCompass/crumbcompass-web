import PropTypes from 'prop-types';
import PageHead from './PageHead';

// Log in, sign up and the password pages: a page head with a plate, and a narrow form.
const AuthPage = ({ title, intro = null, art = 'cardamom', children }) => (
  <>
    <PageHead title={title} plate={{ art }}>{intro && <p>{intro}</p>}</PageHead>
    <div className="wrap section--tight"><div className="narrow">{children}</div></div>
  </>
);

AuthPage.propTypes = {
  title: PropTypes.string.isRequired,
  intro: PropTypes.node,
  art: PropTypes.string,
  children: PropTypes.node.isRequired,
};

export default AuthPage;
