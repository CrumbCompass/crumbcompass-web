import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../store/UserContext';
import { useNotification } from '../store/NotificationContext';
import apiClient from '../services/api';
import { User } from '../models/User';
import { passwordProblem } from '../models/password';

export const useSignUpViewModel = () => {
  const { setUser } = useUser();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Show the password error only once the user has left the field, not while typing.
  const [passwordTouched, setPasswordTouched] = useState(false);
  const passwordError = passwordTouched ? passwordProblem(formData.password) : null;
  const handlePasswordBlur = () => setPasswordTouched(true);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();

    // The browser checks the pattern first; this covers any browser that doesn't.
    const problem = passwordProblem(formData.password);
    if (problem) {
      setPasswordTouched(true);
      showError(problem);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      showError("Passwords don't match");
      return;
    }

    setIsSubmitting(true);

    try {
      // Create a payload with the correct structure that matches the backend expectations
      const userData = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        profilePicture: 1  // Match the camelCase format expected by the schema
      };

      
      // Call the backend directly using apiClient
      const response = await apiClient.post('/auth/register', userData);
      
      // If registration is successful, automatically log in the user
      if (response && response.access_token) {
        // The registration response already contains the access token and user data
        localStorage.setItem('access_token', response.access_token);
        
        // Set the user in the context
        if (response.user) {
          // Create a user object from the response and set it in the context
          const user = User.fromApiResponse(response.user);
          setUser(user);
        } else {
          // If for some reason we don't have user data in the response,
          // fetch the user profile
          try {
            const userProfile = await apiClient.get('/auth/profile');
            const user = User.fromApiResponse(userProfile);
            setUser(user);
          } catch (profileError) {
            console.error("Error fetching user profile after registration:", profileError);
          }
        }
        
        // Show success message
        showSuccess("Account created successfully!");
        
        // Navigate to the homepage
        navigate('/', { replace: true });
      } else {
        // No session means Supabase wants the email address confirmed first
        // ("Confirm email" is on), so logging in now would only fail.
        showSuccess(`Account created. We've emailed a confirmation link to ${formData.email}: open it, then log in.`);
        navigate('/login');
      }
    } catch (err) {
      console.error("Registration error details:", err);
      
      // Show a more specific error message if available
      if (err.data && err.data.errors) {
        // Format validation errors for display
        const errorMessages = Object.entries(err.data.errors)
          .map(([field, errors]) => `${field}: ${errors.join(', ')}`)
          .join('; ');
        showError(errorMessages || err.message || "Failed to create account");
      } else if (err.data && err.data.message) {
        showError(err.data.message);
      } else {
        showError(err.message || "Failed to create account");
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return {
    formData,
    isSubmitting,
    handleChange,
    passwordError,
    handlePasswordBlur,
    handleSubmit,
    navigate
  };
};