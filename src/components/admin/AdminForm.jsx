import { useState } from 'react';
import PropTypes from 'prop-types';

// Form in an admin dialog. `onSave` may throw: the message shows here, because a
// notification would be hidden behind the dialog.
const AdminForm = ({ onSave, onCancel, saveLabel, children }) => {
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSaving) return;
    setError(null);
    setIsSaving(true);
    try {
      await onSave();
    } catch (err) {
      setError(err.message || 'Failed to save. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {children}
      {error && <p className="error-message shake" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="submit" className="btn" aria-disabled={isSaving}>{isSaving ? 'Saving…' : saveLabel}</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
};

AdminForm.propTypes = {
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  saveLabel: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default AdminForm;
