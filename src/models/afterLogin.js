// Where a visitor goes after logging in or signing up.

const AUTH_PAGES = ['/login', '/signup', '/forgot-password', '/reset-password'];

// `from` is a path (the review dialog) or a location (AuthGuard). Only a path inside
// the app passes: "//host", "/\host" and paths with spaces or control characters could
// send the visitor to another site.
export const safePath = (from) => {
  const path = typeof from === 'string' ? from : from?.pathname;
  return typeof path === 'string' && /^\/(?!\/)[^\s\\]*$/.test(path) ? path : null;
};

// { path, state } for navigate(). The review dialog reads the state and opens again.
export const afterLogin = (user, state) => {
  if (state?.reviewIntent) {
    const path = safePath(state.from) ?? '/';
    return {
      path: AUTH_PAGES.includes(path.split('?')[0]) ? '/' : path,
      state: { reviewIntent: true, reviewType: state.reviewType, itemId: state.itemId, score: state.score },
    };
  }
  return { path: user?.isAdmin ? '/admin-dashboard' : '/', state: null };
};
