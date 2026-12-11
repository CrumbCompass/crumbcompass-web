import { Link } from 'react-router-dom';
import { useLoginViewModel } from '../viewmodels/useLoginViewModel';
import Button from '../components/Button';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const Login = () => {
  useDocumentMeta(staticPageMeta('/login'));
  const {
    email,
    setEmail,
    password,
    setPassword,
    isLoading,
    error,
    handleSubmit
  } = useLoginViewModel();

  // A real <form>: Enter submits natively (IME-safe), and password managers
  // recognise the username/current-password pair.
  return (
    <div className="container">
      <div className="card">
        <h1>Login</h1>
        <p>Enter credentials to review</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              name="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="error-text auth-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-actions" style={{ display: 'flex', justifyContent: 'center' }}>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Logging in...' : 'Log In'}
            </Button>
          </div>

          <p className="auth-links">
            <Link to="/forgot-password">Forgot your password?</Link>
            {' · '}
            <Link to="/signup">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
