import { useState } from 'react';
import apiClient from '../services/api';

export const useForgotPasswordViewModel = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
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
      setMessage(err?.status === 422 ? 'Please enter a valid email address.' : 'Something went wrong. Please try again in a moment.');
      setStatus('error');
    }
  };

  return { email, setEmail, status, message, handleSubmit };
};
