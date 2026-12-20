import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';
import PasswordRules from '../components/PasswordRules';
import { PASSWORD_MIN_LENGTH, PASSWORD_PATTERN, PASSWORD_RULE_MESSAGE } from '../models/password';
import { useResetPasswordViewModel } from '../viewmodels/useResetPasswordViewModel';

const ResetPassword = () => {
  useDocumentMeta(staticPageMeta('/reset-password'));
  const { link, password, setPassword, passwordError, handlePasswordBlur, status, message, handleSubmit } = useResetPasswordViewModel();
  const [showPassword, setShowPassword] = useState(false);

  let body;
  if (status === 'done') {
    body = (
      <div className="login-form">
        <p role="status">Your password has been changed.</p>
        <p className="auth-links"><Link to="/login">Log in with your new password</Link></p>
      </div>
    );
  } else if (!link.accessToken) {
    body = (
      <div className="login-form">
        <p role="alert">
          {link.error || 'Open this page from the link in your password reset email.'}
        </p>
        <p className="auth-links"><Link to="/forgot-password">Send a new reset link</Link></p>
      </div>
    );
  } else {
    // A real <form>: the hidden username lets password managers save the new
    // password for the right account, and new-password asks them to suggest one.
    body = (
      <form className="login-form" onSubmit={handleSubmit}>
        <p>Choose a new password{link.email ? ` for ${link.email}` : ''}.</p>
        <input
          type="email"
          name="username"
          autoComplete="username"
          value={link.email}
          readOnly
          hidden
        />
        <div className="form-group">
          <label htmlFor="new-password">New password:</label>
          <PasswordRules id="new-password-hint" />
          <input
            type={showPassword ? 'text' : 'password'}
            id="new-password"
            name="new-password"
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            pattern={PASSWORD_PATTERN}
            title={PASSWORD_RULE_MESSAGE}
            required
            aria-invalid={Boolean(passwordError)}
            aria-describedby={passwordError ? 'new-password-hint new-password-error' : 'new-password-hint'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={handlePasswordBlur}
            disabled={status === 'saving'}
          />
          {passwordError && <div id="new-password-error" className="error-text">{passwordError}</div>}
          <label className="show-password">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            {' '}Show password
          </label>
        </div>

        {status === 'error' && (
          <div className="error-text auth-error" role="alert">{message}</div>
        )}

        <div className="form-actions" style={{ display: 'flex', justifyContent: 'center' }}>
          <Button type="submit" disabled={status === 'saving'}>
            {status === 'saving' ? 'Saving...' : 'Set new password'}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Choose a new password</h1>
        {body}
      </div>
    </div>
  );
};

export default ResetPassword;
