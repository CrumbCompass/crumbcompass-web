import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../store/UserContext';
import { useNotification } from '../store/NotificationContext';
import apiClient, { isTimeout } from '../services/api';
import { User } from '../models/User';
import { passwordProblem } from '../models/password';
import { afterLogin } from '../models/afterLogin';

// The API names the field in its message: "Email already registered", "Username already taken"
const fieldOf = (message) =>
  ['email', 'username', 'password'].find((field) => message.toLowerCase().includes(field)) ?? 'form';

export const useSignUpViewModel = () => {
  const { currentUser, setUser } = useUser();
  const { showSuccess } = useNotification();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Runs after signing up here, and for visitors who are already logged in
  useEffect(() => {
    if (!currentUser) return;
    const next = afterLogin(currentUser, state);
    navigate(next.path, { replace: true, state: next.state });
  }, [currentUser, state, navigate]);

  const handleChange = ({ target: { name, value } }) => {
    setFormData((old) => ({ ...old, [name]: value }));
    setErrors((old) => ({ ...old, [name]: undefined, form: undefined }));
  };

  // Show the password error only once the user has left the field, not while typing
  const handlePasswordBlur = () => {
    if (formData.password) setErrors((old) => ({ ...old, password: passwordProblem(formData.password) ?? undefined }));
  };

  // Returns the name of the field that failed, or null
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return null;
    const fail = (field, message) => {
      setErrors({ [field]: message });
      return field;
    };

    // The browser checks the pattern first; this covers any browser that doesn't
    const problem = passwordProblem(formData.password);
    if (problem) return fail('password', problem);
    if (formData.password !== formData.confirmPassword) return fail('confirmPassword', "Passwords don't match");

    setErrors({});
    setIsSubmitting(true);
    try {
      const { username, email, password } = formData;
      const response = await apiClient.post('/auth/register', { username, email, password, profilePicture: 1 });
      if (!response?.access_token) {
        // No session: the email address has to be confirmed before logging in works
        showSuccess(`Account created. We've emailed a confirmation link to ${email}: open it, then log in.`, 8000);
        navigate('/login', { state });
        return null;
      }
      localStorage.setItem('access_token', response.access_token);
      if (response.refresh_token) localStorage.setItem('refresh_token', response.refresh_token);
      setUser(User.fromApiResponse(response.user ?? (await apiClient.get('/auth/profile'))));
      showSuccess('Account created successfully!');
      return null;
    } catch (err) {
      if (isTimeout(err)) {
        return fail('form', 'This is taking longer than usual, but your account may already be made. Check your inbox or try logging in before you sign up again.');
      }
      const message = err.message || "We couldn't create your account. Please try again.";
      return fail(err.status >= 400 && err.status < 500 ? fieldOf(message) : 'form', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return { formData, errors, isSubmitting, handleChange, handlePasswordBlur, handleSubmit, state };
};
