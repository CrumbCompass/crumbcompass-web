import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import apiClient from '../services/api';
import { useUser } from '../store/UserContext';
import { parseRecoveryHash } from '../models/PasswordResetLink';
import { passwordProblem } from '../models/password';

export const useResetPasswordViewModel = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useUser();
  const [link, setLink] = useState(() => parseRecoveryHash(location.hash));
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('idle'); // idle | saving | done | error
  const [message, setMessage] = useState('');
  // Show the password error only once the user has left the field, not while typing.
  const [passwordTouched, setPasswordTouched] = useState(false);
  const passwordError = passwordTouched ? passwordProblem(password) : null;
  const handlePasswordBlur = () => setPasswordTouched(true);

  // Read each reset link that arrives (also a second one opened in this tab),
  // then take the token out of the address bar and browser history.
  useEffect(() => {
    if (!location.hash) return;
    setLink(parseRecoveryHash(location.hash));
    setStatus('idle');
    setMessage('');
    navigate({ pathname: location.pathname, search: location.search }, { replace: true });
  }, [location.hash, location.pathname, location.search, navigate]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!link.accessToken || status === 'saving') return;
    // The browser checks the pattern first; this covers any browser that doesn't.
    if (passwordProblem(password)) {
      setPasswordTouched(true);
      return;
    }
    setStatus('saving');
    try {
      await apiClient.post('/auth/reset-password', { access_token: link.accessToken, new_password: password });
      // The backend ends every session after a reset, so forget any local one too.
      logout();
      setStatus('done');
    } catch (err) {
      if (err?.status === 401) {
        setMessage('This reset link has expired. Request a new one.');
      } else if (err?.status === 429) {
        setMessage('Too many attempts. Please wait a while and try again.');
      } else if (err?.status === 422) {
        setMessage(err?.message || 'Choose a password that meets the rules above.');
      } else {
        setMessage(err?.message || 'Something went wrong. Please try again in a moment.');
      }
      setStatus('error');
    }
  }, [link.accessToken, password, status, logout]);

  return { link, password, setPassword, passwordError, handlePasswordBlur, status, message, handleSubmit };
};
