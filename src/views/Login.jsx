import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import AuthPage from '../components/AuthPage';
import PasswordField from '../components/PasswordField';
import { useLoginViewModel } from '../viewmodels/useLoginViewModel';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const Login = () => {
  useDocumentMeta(staticPageMeta('/login'));
  const { email, setEmail, password, setPassword, isSubmitting, error, notice, handleSubmit, state, isReviewing } = useLoginViewModel();
  const formRef = useRef(null);

  useEffect(() => {
    if (error) formRef.current?.elements.password.focus();
  }, [error]);

  return (
    <AuthPage title="Log in" intro={isReviewing ? 'Log in and we take you back to your score.' : null}>
      {notice && !error && <p className="auth-notice" role="alert">{notice}</p>}
      <form ref={formRef} onSubmit={handleSubmit} className={error ? 'shake' : undefined}>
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
          />
        </div>
        <PasswordField
          id="password"
          label="Password:"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button type="submit" className="btn btn-lg auth-submit" aria-disabled={isSubmitting}>
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="auth-links"><Link to="/forgot-password">Forgot your password?</Link></p>
      <p className="auth-links">New here? <Link to="/signup" state={state}>Create an account</Link></p>
    </AuthPage>
  );
};

export default Login;
