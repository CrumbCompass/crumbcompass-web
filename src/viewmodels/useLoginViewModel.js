import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../store/UserContext';
import { afterLogin } from '../models/afterLogin';
import { loginNotice } from '../models/loginNotice';
import { draftIntent, hasDraft, readDraft } from '../models/reviewDraft';

export const useLoginViewModel = () => {
  const { currentUser, login, accountFailed } = useUser();
  const { state, search } = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Runs after logging in here, and for visitors who already were
  useEffect(() => {
    if (!currentUser) return;
    const next = afterLogin(currentUser, state?.reviewIntent ? state : draftIntent(readDraft(currentUser.id)));
    navigate(next.path, { replace: true, state: next.state });
  }, [currentUser, state, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  return {
    email, setEmail,
    password, setPassword,
    isSubmitting, error, handleSubmit,
    notice: loginNotice({ state, search, accountFailed }),
    // Handed on to the sign-up page, so a new account also returns to the review
    state,
    isReviewing: Boolean(state?.reviewIntent) || hasDraft(),
  };
};
