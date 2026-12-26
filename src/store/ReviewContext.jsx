// Nothing reads this context any more: the rating form keeps its own state
// (viewmodels/useReviewForm.js). App.jsx still renders the provider, so it passes through.
export const ReviewProvider = ({ children }) => children;
