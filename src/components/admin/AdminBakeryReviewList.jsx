// 1. First, let's modify the AdminBakeryReviewList.jsx component
import React, { useState } from "react";
import Button from "../Button";

const STATUS_LABELS = { approved: 'Published', pending: 'Held by AI', rejected: 'Hidden' };

const BakeryReviewList = ({ reviews, updateReview, updateCallback, onModerate }) => {
  // State to track which reviews are expanded
  const [expandedReviews, setExpandedReviews] = useState({});
  
  // Ensure reviews is always an array to prevent the map error
  const safeReviews = Array.isArray(reviews) ? reviews : [];
  
  // Function to toggle expanded state for a specific review
  const toggleReviewExpansion = (reviewId) => {
    setExpandedReviews(prev => ({
      ...prev,
      [reviewId]: !prev[reviewId]
    }));
  };

  // Deletion (confirm prompt + API call + refresh) lives in the view model,
  // passed in as updateCallback; this list only reports which row was clicked.
  const onDelete = (id) => {
    if (!id) {
      console.error("Missing review ID for deletion");
      return;
    }
    if (typeof updateCallback === 'function') {
      updateCallback(id);
    }
  };

  if (safeReviews.length === 0) {
    return <p className="no-data">No bakery reviews found. Create one to get started.</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table admin-table">
        <thead>
          <tr>
            <th>Review</th>
            <th>Status</th>
            <th>Overall Rating</th>
            <th>Service Rating</th>
            <th>Price Rating</th>
            <th>Atmosphere Rating</th>
            <th>Location Rating</th>
            <th>User</th>
            <th>Bakery</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {safeReviews.map((review) => {
            const isExpanded = expandedReviews[review.id] || false;
            const reviewText = review.review || "No review text";
            const shouldTruncate = reviewText.length > 100;
            const displayText = shouldTruncate && !isExpanded 
              ? `${reviewText.substring(0, 100)}...` 
              : reviewText;
            
            return (
              <tr key={review.id}>
                <td>
                  <div>
                    {displayText}
                    {shouldTruncate && (
                      <button
                        onClick={() => toggleReviewExpansion(review.id)}
                        className="text-link"
                        style={{ 
                          display: 'block', 
                          background: 'none', 
                          border: 'none', 
                          color: 'var(--primary)', 
                          cursor: 'pointer',
                          marginTop: '5px',
                          padding: 0
                        }}
                      >
                        {isExpanded ? 'Show less' : 'Show more'}
                      </button>
                    )}
                  </div>
                </td>
                <td>
                  <span className={`review-status review-status--${review.status || 'approved'}`}>
                    {STATUS_LABELS[review.status] || STATUS_LABELS.approved}
                  </span>
                  {review.moderationReason && (
                    <span className="review-status-reason">{review.moderationReason}</span>
                  )}
                </td>
                <td>{review.overallRating}</td>
                <td>{review.serviceRating}</td>
                <td>{review.priceRating}</td>
                <td>{review.atmosphereRating}</td>
                <td>{review.locationRating}</td>
                <td>{review.userId || 'Anonymous'}</td>
                <td>{review.bakery?.name || review.bakery_name || review.bakeryName || '—'}</td>
                <td>
                  <div className="table-actions">
                    {onModerate && review.status !== 'approved' && (
                      <button
                        className="action-button approve"
                        onClick={() => onModerate(review.id, 'approve')}
                      >
                        Publish
                      </button>
                    )}
                    {onModerate && review.status === 'pending' && (
                      <button
                        className="action-button reject"
                        onClick={() => onModerate(review.id, 'reject')}
                      >
                        Hide
                      </button>
                    )}
                    <button 
                      className="action-button edit"
                      onClick={() => updateReview(review)}
                    >
                      Update
                    </button>
                    <button 
                      className="action-button delete"
                      onClick={() => onDelete(review.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default BakeryReviewList;