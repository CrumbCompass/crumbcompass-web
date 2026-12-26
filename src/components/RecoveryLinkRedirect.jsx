import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { emailLinkResult, isRecoveryHash } from '../models/PasswordResetLink';
import { useNotification } from '../store/NotificationContext';

// Supabase sends a reset link to the backend's PASSWORD_RESET_REDIRECT_URL, or to
// the project's Site URL when that is empty or not on the Redirect URLs list.
// Wherever it lands, move it to the reset page with its fragment intact.
// The other links (confirm an email, or any link that failed) land on the homepage:
// say what happened, and take the fragment out of the address bar.
const RecoveryLinkRedirect = () => {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const { showInfo } = useNotification();

  useEffect(() => {
    if (pathname === '/reset-password') return; // reads its own link
    if (isRecoveryHash(hash)) {
      navigate({ pathname: '/reset-password', hash }, { replace: true });
      return;
    }
    const result = emailLinkResult(hash);
    if (!result) return;
    if (localStorage.getItem('access_token')) {
      navigate({ pathname, search }, { replace: true });
      showInfo(result.text, 10000);
    } else {
      navigate('/login', { replace: true, state: { notice: result.text + result.help } });
    }
  }, [pathname, search, hash, navigate, showInfo]);

  return null;
};

export default RecoveryLinkRedirect;
