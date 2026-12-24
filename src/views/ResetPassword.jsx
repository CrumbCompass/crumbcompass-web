import { Link } from 'react-router-dom';
import AuthPage from '../components/AuthPage';
import PasswordField from '../components/PasswordField';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';
import { useResetPasswordViewModel } from '../viewmodels/useResetPasswordViewModel';

const ResetPassword = () => {
  useDocumentMeta(staticPageMeta('/reset-password'));
  const { link, password, setPassword, passwordError, handlePasswordBlur, status, message, handleSubmit } = useResetPasswordViewModel();

  if (status === 'done') {
    return (
      <AuthPage title="Password changed" art="spandauer">
        <p role="status">Your password has been changed.</p>
        <p className="auth-links"><Link to="/login">Log in with your new password</Link></p>
      </AuthPage>
    );
  }

  if (!link.accessToken) {
    return (
      <AuthPage title="Choose a new password" art="spandauer">
        <p role="alert">{link.error || 'Open this page from the link in your password reset email.'}</p>
        <p className="auth-links"><Link to="/forgot-password">Send a new reset link</Link></p>
      </AuthPage>
    );
  }

  // The hidden username lets password managers save the new password for the right account
  return (
    <AuthPage title="Choose a new password" intro={link.email ? `For ${link.email}.` : null} art="spandauer">
      <form onSubmit={handleSubmit} className={status === 'error' ? 'shake' : undefined}>
        <input type="email" name="username" autoComplete="username" value={link.email} readOnly hidden />
        <PasswordField
          id="new-password"
          label="New password:"
          autoComplete="new-password"
          rules
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={handlePasswordBlur}
          error={passwordError}
        />
        {status === 'error' && <p className="auth-error" role="alert">{message}</p>}
        <button type="submit" className="btn btn-lg auth-submit" aria-disabled={status === 'saving'}>
          {status === 'saving' ? 'Saving…' : 'Set new password'}
        </button>
      </form>
    </AuthPage>
  );
};

export default ResetPassword;
