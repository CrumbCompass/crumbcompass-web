import { useState } from 'react';
import PropTypes from 'prop-types';
import AdminTable, { RowActions } from './AdminTable';
import { SUB_SCORES } from '../../models/reviewForm';

const STATUS_LABELS = { approved: 'Published', pending: 'Held by AI', rejected: 'Hidden' };
const CUT = 100;

const ReviewText = ({ text }) => {
  const [open, setOpen] = useState(false);
  if (!text?.trim()) return 'No review text';
  if (text.length <= CUT) return text;
  return (
    <>
      {open ? text : `${text.slice(0, CUT)}…`}{' '}
      <button type="button" className="btn-link" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Show less' : 'Show more'}
      </button>
    </>
  );
};

ReviewText.propTypes = { text: PropTypes.string };

const AdminReviewList = ({ kind, noun, reviews, items, onEdit, onDelete, onModerate }) => (
  <AdminTable
    label={`${noun} reviews`}
    columns={[noun, 'Review', 'Status', 'Overall', ...SUB_SCORES[kind].map(([, label]) => label), 'User', 'Actions']}
    empty="No reviews found."
  >
    {reviews.map((review) => {
      const id = kind === 'bakery' ? review.bakeryId : review.productId;
      const name = items.find((item) => item.id === id)?.label ?? review[`${kind}_name`] ?? `Unknown ${kind}`;
      const status = review.status || 'approved';
      return (
        <tr key={review.id}>
          <th scope="row">{name}</th>
          <td className="admin-text"><ReviewText text={review.review} /></td>
          <td>
            <span className={`admin-status admin-status--${status}`}>{STATUS_LABELS[status]}</span>
            {review.moderationReason && <span className="admin-reason">{review.moderationReason}</span>}
          </td>
          <td>{review.overallRating}</td>
          {SUB_SCORES[kind].map(([field]) => <td key={field}>{review[field] ?? '-'}</td>)}
          <td>{review.username || review.userId || 'Anonymous'}</td>
          <td>
            {/* The API refuses to change a review without an author */}
            <RowActions name={`review ${review.id} of ${name}`} edit="Update" onEdit={review.userId ? () => onEdit(review) : null} onDelete={() => onDelete(review)}>
              {status !== 'approved' && <button type="button" onClick={() => onModerate(review, 'approve')}>Publish</button>}
              {status === 'pending' && <button type="button" onClick={() => onModerate(review, 'reject')}>Hide</button>}
            </RowActions>
          </td>
        </tr>
      );
    })}
  </AdminTable>
);

AdminReviewList.propTypes = {
  kind: PropTypes.oneOf(['bakery', 'product']).isRequired,
  noun: PropTypes.string.isRequired,
  reviews: PropTypes.array.isRequired,
  items: PropTypes.array.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onModerate: PropTypes.func.isRequired,
};

export default AdminReviewList;
