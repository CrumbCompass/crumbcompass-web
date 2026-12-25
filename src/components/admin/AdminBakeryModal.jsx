import { useState } from 'react';
import PropTypes from 'prop-types';
import AdminForm from './AdminForm';

// [field, label, extra input props]. Limits match the API.
const FIELDS = [
  ['name', 'Bakery Name: *', { required: true, minLength: 2, maxLength: 80 }],
  ['streetName', 'Street Name: *', { required: true, maxLength: 80 }],
  ['streetNumber', 'Street Number: *', { required: true, maxLength: 10 }],
  ['zipCode', 'Zip Code: *', { required: true, pattern: '\\d{4}', title: 'Four digits, for example 2200', inputMode: 'numeric', maxLength: 4 }],
  ['imageUrl', 'Image URL:', { inputMode: 'url', pattern: '(https?:/)?/.+', title: 'Starts with https:// or, for a picture on this site, with /', maxLength: 255 }],
  ['websiteUrl', 'Website URL:', { type: 'url', pattern: 'https?://.+', title: 'Starts with http:// or https://', maxLength: 255 }],
];

const AdminBakeryModal = ({ bakery = null, onSave, onCancel }) => {
  const [form, setForm] = useState(() => Object.fromEntries(FIELDS.map(([field]) => [field, bakery?.[field] ?? ''])));

  // The API wants empty strings for empty optional fields, not null
  const save = () => onSave(Object.fromEntries(FIELDS.map(([field]) => [field, form[field].trim()])));

  return (
    <AdminForm onSave={save} onCancel={onCancel} saveLabel={bakery ? 'Update' : 'Create'}>
      {FIELDS.map(([field, label, props]) => (
        <div className="form-group" key={field}>
          <label htmlFor={field}>{label}</label>
          <input
            type="text"
            id={field}
            name={field}
            autoComplete="off"
            value={form[field]}
            onChange={(e) => setForm({ ...form, [field]: e.target.value })}
            {...props}
          />
        </div>
      ))}
    </AdminForm>
  );
};

AdminBakeryModal.propTypes = {
  bakery: PropTypes.object,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default AdminBakeryModal;
