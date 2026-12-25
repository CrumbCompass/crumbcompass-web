import PropTypes from 'prop-types';
import PageHead from './PageHead';

// Log in, sign up and the password pages: a title and a narrow form, no picture in the way.
const AuthPage = ({ title, intro = null, children }) => (
  <>
    <PageHead title={title}>{intro && <p>{intro}</p>}</PageHead>
    <div className="wrap section--tight"><div className="narrow">{children}</div></div>
  </>
);

AuthPage.propTypes = {
  title: PropTypes.string.isRequired,
  intro: PropTypes.node,
  children: PropTypes.node.isRequired,
};

export default AuthPage;
