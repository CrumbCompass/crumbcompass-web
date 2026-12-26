// Why a visitor is on the login page, when it wasn't their own choice. null: it was.
// services/api.js adds ?session=ended, RecoveryLinkRedirect hands over a notice.
export const loginNotice = ({ state, search, accountFailed }) => {
  if (state?.notice) return state.notice;
  if (new URLSearchParams(search).get('session') === 'ended') return "You've been logged out because your login ran out. Log in again.";
  if (accountFailed) return "We couldn't load your account. Reload the page, or log in again.";
  return null;
};
