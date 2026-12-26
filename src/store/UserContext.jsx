import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import apiClient from '../services/api';
import { User } from '../models/User';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  // There is a login, but the account didn't load: no answer from the API
  const [accountFailed, setAccountFailed] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      apiClient.get('/auth/profile')
        .then(response => {
          setCurrentUser(User.fromApiResponse(response));
          setIsLoading(false);
        })
        .catch((err) => {
          console.error('Profile fetch failed:', err);
          // A slow or unreachable API says nothing about the login, so keep it
          if (err.temporary) setAccountFailed(true);
          else localStorage.removeItem('access_token');
          setCurrentUser(null);
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  // Keep both tokens: api.js uses the refresh token to renew an expired access token.
  const storeTokens = ({ access_token, refresh_token }) => {
    if (access_token) localStorage.setItem('access_token', access_token);
    if (refresh_token) localStorage.setItem('refresh_token', refresh_token);
  };

  const login = useCallback(async (email, password) => {
    setIsLoading(true);
    setError(null);
    try {
      // Backend schema UserLogin is { email, password }. Never log the password.
      const response = await apiClient.post('/auth/login', { email, password });

      const { user } = response;
      storeTokens(response);
      setCurrentUser(User.fromApiResponse(user));
      return User.fromApiResponse(user);
    } catch (err) {
      const msg = err.message || 'Login failed. Please try again.';
      setError(msg);
      console.error('Login error:', err);
      throw new Error(msg, { cause: err });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (userData) => {
    setIsLoading(true);
    setError(null);
    try {
  
      // Use apiClient directly without creating a new User instance
      const response = await apiClient.post('/auth/register', userData);
  
      const { user: registeredUser } = response;
      storeTokens(response);
      setCurrentUser(User.fromApiResponse(registeredUser));
      return User.fromApiResponse(registeredUser);
    } catch (err) {
      // Enhanced error handling
      const msg = err.data?.message || err.message || 'Registration failed. Please try again.';
      setError(msg);
      console.error('Registration error:', err);
      
      if (err.status === 422) {
        console.error('Validation errors:', err.data);
        // If the backend returns specific validation errors
        if (err.data?.errors) {
          const errorMessages = Object.entries(err.data.errors)
            .map(([field, errors]) => `${field}: ${errors.join(', ')}`)
            .join('; ');
          throw new Error(errorMessages || msg, { cause: err });
        }
      }
      
      throw new Error(msg, { cause: err });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Log out in this browser only. After deleting the account there is no session left to
  // revoke, and asking for it would answer "your login has ended".
  const forgetLogin = useCallback(() => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setCurrentUser(null);
  }, []);

  const logout = useCallback(() => {
    // Revoke the session server-side (best effort), then forget it locally.
    if (localStorage.getItem('access_token')) {
      apiClient.post('/auth/logout', {}).catch(() => {});
    }
    forgetLogin();
  }, [forgetLogin]);

  const value = useMemo(() => ({
    currentUser,
    isLoading,
    error,
    accountFailed,
    login,
    register,
    logout,
    forgetLogin,
    setUser: setCurrentUser
  }), [currentUser, isLoading, error, accountFailed, login, register, logout, forgetLogin]);

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};