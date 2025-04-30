import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../store/UserContext';

export const useLoginViewModel = () => {
  const { login, isLoading, error, currentUser } = useUser();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('e2e-admin@example.com');
  const [password, setPassword] = useState('REDACTED-password');
  
  useEffect(() => {
    if (currentUser && currentUser.isAdmin) {
      navigate('/admin-dashboard');
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const user = await login(email, password);
      
      if (user && user.isAdmin) {
        navigate('/admin-dashboard');
      }
    } catch (err) {
      console.error('Login error:', err);
    }
  };
  
  const handleMockLogin = async () => {
    try {
      const user = await login('e2e-admin@example.com', 'REDACTED-password');
      if (user && user.isAdmin) {
        navigate('/admin-dashboard');
      }
    } catch (err) {
      console.error('Mock login error:', err);
    }
  };
  
  return {
    email,
    setEmail,
    password,
    setPassword,
    isLoading,
    error,
    handleSubmit,
    handleMockLogin
  };
};