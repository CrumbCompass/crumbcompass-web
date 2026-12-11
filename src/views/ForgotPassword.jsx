import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import apiClient from '../services/api';
import { useDocumentMeta } from '../seo/useDocumentMeta';
import { staticPageMeta } from '../seo/meta';

const ForgotPassword = () => {
  useDocumentMeta(staticPageMeta('/forgot-password'));
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const response = await apiClient.post('/auth/forgot-password', { email }, false);
      setMessage(response?.message || 'If an account exists for that email, a password reset link has been sent.');
      setStatus('sent');
    } catch (err) {
      setMessage(err?.status === 422 ? 'Please enter a valid email address.' : 'Something went wrong. Please try again in a moment.');
      setStatus('error');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Reset your password</h1>

        {status === 'sent' ? (
          <div className="login-form">
            <p role="status">{message}</p>
            <p>Check your inbox (and spam folder) and follow the link to choose a new password.</p>
            <p className="auth-links"><Link to="/login">Back to login</Link></p>
          </div>
        ) : (
          <form className="login-form" onSubmit={handleSubmit}>
            <p>Enter the email you signed up with and we&apos;ll send you a reset link.</p>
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
                disabled={status === 'sending'}
              />
            </div>

            {status === 'error' && (
              <div className="error-text auth-error" role="alert">{message}</div>
            )}

            <div className="form-actions" style={{ display: 'flex', justifyContent: 'center' }}>
              <Button type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending...' : 'Send reset link'}
              </Button>
            </div>

            <p className="auth-links"><Link to="/login">Back to login</Link></p>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
