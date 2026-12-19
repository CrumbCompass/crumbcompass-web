import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isRecoveryHash } from '../models/PasswordResetLink';

// Supabase sends a reset link to the backend's PASSWORD_RESET_REDIRECT_URL, or to
// the project's Site URL when that is empty or not on the Redirect URLs list.
// Wherever it lands, move it to the reset page with its fragment intact.
const RecoveryLinkRedirect = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.pathname !== '/reset-password' && isRecoveryHash(location.hash)) {
      navigate({ pathname: '/reset-password', hash: location.hash }, { replace: true });
    }
  }, [location.pathname, location.hash, navigate]);

  return null;
};

export default RecoveryLinkRedirect;
