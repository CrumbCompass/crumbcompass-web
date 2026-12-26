import { useState } from 'react';
import apiClient, { isTimeout } from '../services/api';

export const useForgotPasswordViewModel = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | sent | invalid | error
  const [message, setMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    try {
      const response = await apiClient.post('/auth/forgot-password', { email });
      setMessage(response?.message || 'If an account exists for that email, a password reset link has been sent.');
      setStatus('sent');
    } catch (err) {
      if (err.status === 422) {
        setMessage('Please enter a valid email address.');
        setStatus('invalid');
        return;
      }
      setMessage(isTimeout(err)
        ? 'This is taking longer than usual, but the email may already be on its way. Check your inbox and spam folder before you try again.'
        : err.message);
      setStatus('error');
    }
  };

  return { email, setEmail, status, message, handleSubmit };
};
