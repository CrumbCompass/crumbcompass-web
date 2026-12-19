import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import apiClient from '../services/api';
import { useUser } from '../store/UserContext';
import { parseRecoveryHash } from '../models/PasswordResetLink';

export const MIN_PASSWORD_LENGTH = 8; // same rule as the backend (ResetPasswordRequest)

export const useResetPasswordViewModel = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useUser();
  const [link, setLink] = useState(() => parseRecoveryHash(location.hash));
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('idle'); // idle | saving | done | error
  const [message, setMessage] = useState('');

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
    if (!link.accessToken) return;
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
        setMessage(`Choose a password with at least ${MIN_PASSWORD_LENGTH} characters.`);
      } else {
        setMessage(err?.message || 'Something went wrong. Please try again in a moment.');
      }
      setStatus('error');
    }
  }, [link.accessToken, password, logout]);

  return { link, password, setPassword, status, message, handleSubmit };
};
