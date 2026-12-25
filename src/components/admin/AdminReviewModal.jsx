import { useState } from 'react';
import PropTypes from 'prop-types';
import AdminForm from './AdminForm';
import { SUB_SCORES } from '../../models/reviewForm';

// Create or edit a review. The API keeps the author and the bakery or product of an
// existing review, and posts a new one under the admin's own account.
const AdminReviewModal = ({ kind, noun, review = null, items, onSave, onCancel }) => {
  const idField = `${kind}Id`;
  const scores = [['overallRating', 'Overall'], ...SUB_SCORES[kind]];
  const [form, setForm] = useState({
    review: review?.review ?? '',
    [idField]: review?.[idField] ?? '',
    ...Object.fromEntries(scores.map(([field]) => [field, review?.[field] ?? ''])),
  });
  const change = ({ target: { name, value } }) => setForm((old) => ({ ...old, [name]: value }));

  const save = () =>
    onSave({
      review: form.review.trim(),
      // An empty sub-score is "no score", never a 1
      ...Object.fromEntries(scores.map(([field]) => [field, Number(form[field]) || null])),
      ...(!review && { [idField]: Number(form[idField]) }),
    });

  return (
    <AdminForm onSave={save} onCancel={onCancel} saveLabel={review ? 'Update Review' : 'Create Review'}>
      {review ? (
        <p className="admin-about">
          {noun}: <strong>{items.find((item) => item.id === review[idField])?.label ?? 'Unknown'}</strong>, by{' '}
          <strong>{review.username || 'Anonymous'}</strong>
        </p>
      ) : (
        <div className="form-group">
          <label htmlFor={idField}>{noun}: *</label>
          <select id={idField} name={idField} value={form[idField]} onChange={change} required>
            <option value="">Select a {noun}</option>
            {items.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
          <p className="form-hint">The review is posted under your own account.</p>
        </div>
      )}
      <div className="form-group">
        <label htmlFor="review">Review Text: *</label>
        <textarea id="review" name="review" rows={4} value={form.review} onChange={change} required />
      </div>
      <div className="admin-scores">
        {scores.map(([field, label]) => (
          <div key={field}>
            <label htmlFor={field}>{label} Rating (1-10):{field === 'overallRating' && ' *'}</label>
            <input
              type="number"
              id={field}
              name={field}
              min={1}
              max={10}
              value={form[field]}
              onChange={change}
              required={field === 'overallRating'}
            />
          </div>
        ))}
      </div>
    </AdminForm>
  );
};

AdminReviewModal.propTypes = {
  kind: PropTypes.oneOf(['bakery', 'product']).isRequired,
  noun: PropTypes.string.isRequired,
  review: PropTypes.object,
  items: PropTypes.array.isRequired,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default AdminReviewModal;
