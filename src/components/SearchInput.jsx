import { useId } from 'react';
import PropTypes from 'prop-types';

// Search box of the admin lists. The browser adds the clear button.
export const AdminSearchInput = ({ label, value, onChange }) => {
  const id = useId();
  return (
    <div className="admin-search">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="search" value={value} onChange={(e) => onChange(e.target.value)} autoComplete="off" />
    </div>
  );
};

AdminSearchInput.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};
