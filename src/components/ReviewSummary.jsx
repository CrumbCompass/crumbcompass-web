import { useId } from 'react';

// AI summary of a bakery's or product's approved reviews (render only).
// The backend stores it and rebuilds it when reviews change; nothing is shown
// until a summary exists.
const ReviewSummary = ({ summary, formatDate }) => {
  const headingId = useId();
  if (!summary?.summary) return null;

  return (
    <section className="ai-review-summary" aria-labelledby={headingId}>
      <h3 id={headingId} className="ai-review-summary-title">What reviewers say</h3>
      <p className="ai-review-summary-text">{summary.summary}</p>
      <p className="ai-review-summary-meta">
        AI summary of {summary.reviewCount} {summary.reviewCount === 1 ? 'review' : 'reviews'}
        {summary.generatedAt && formatDate && (
          <>
            {', updated '}
            <time dateTime={summary.generatedAt}>{formatDate(summary.generatedAt)}</time>
          </>
        )}
      </p>
    </section>
  );
};

export default ReviewSummary;
