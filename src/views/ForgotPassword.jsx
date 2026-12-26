import { Link } from 'react-router-dom';
import AuthPage from '../components/AuthPage';
import { useForgotPasswordViewModel } from '../viewmodels/useForgotPasswordViewModel';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const ForgotPassword = () => {
  useDocumentMeta(staticPageMeta('/forgot-password'));
  const { email, setEmail, status, message, handleSubmit } = useForgotPasswordViewModel();

  if (status === 'sent') {
    return (
      <AuthPage title="Check your inbox">
        <p role="status">{message}</p>
        <p className="auth-links">Open the link in the email to choose a new password. Look in your spam folder too.</p>
        <p className="auth-links"><Link to="/login">Back to login</Link></p>
      </AuthPage>
    );
  }

  return (
    <AuthPage title="Reset your password" intro="Enter the email you signed up with and we'll send you a reset link.">
      <form onSubmit={handleSubmit} className={['invalid', 'error'].includes(status) ? 'shake' : undefined}>
        <div className="form-group">
          <label htmlFor="reset-email">Email:</label>
          <input
            type="email"
            id="reset-email"
            name="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={status === 'invalid'}
            aria-describedby={status === 'invalid' ? 'reset-email-error' : undefined}
          />
          {status === 'invalid' && <p className="error-text" id="reset-email-error" role="alert">{message}</p>}
        </div>
        {status === 'error' && <p className="auth-error" role="alert">{message}</p>}
        <button type="submit" className="btn btn-lg auth-submit" aria-disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send reset link'}
        </button>
      </form>
      <p className="auth-links"><Link to="/login">Back to login</Link></p>
    </AuthPage>
  );
};

export default ForgotPassword;
