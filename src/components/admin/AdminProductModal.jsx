import { useState } from 'react';
import PropTypes from 'prop-types';
import AdminForm from './AdminForm';

const AdminProductModal = ({ product = null, bakeries, categories, onSave, onCancel }) => {
  const [form, setForm] = useState({
    name: product?.name ?? '',
    bakeryId: product?.bakeryId ?? '',
    categoryId: product?.categoryId ?? '',
    subcategoryId: product?.subcategoryId ?? '',
    imageUrl: product?.imageUrl ?? '',
  });
  const subcategories = categories.find((c) => c.id === Number(form.categoryId))?.subcategories ?? [];

  const change = ({ target: { name, value } }) =>
    setForm((old) => ({ ...old, [name]: value, ...(name === 'categoryId' && { subcategoryId: '' }) }));

  const save = () =>
    onSave({
      name: form.name.trim(),
      bakeryId: Number(form.bakeryId),
      categoryId: Number(form.categoryId) || null,
      subcategoryId: Number(form.subcategoryId) || null,
      imageUrl: form.imageUrl.trim(),
    });

  const select = (name, label, options, props) => (
    <div className="form-group">
      <label htmlFor={name}>{label}:</label>
      <select id={name} name={name} value={form[name]} onChange={change} {...props}>
        <option value="">Select a {label}</option>
        {options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
      </select>
    </div>
  );

  return (
    <AdminForm onSave={save} onCancel={onCancel} saveLabel={product ? 'Update Product' : 'Create Product'}>
      <div className="form-group">
        <label htmlFor="name">Product Name:</label>
        <input type="text" id="name" name="name" value={form.name} onChange={change} maxLength={80} autoComplete="off" required />
      </div>
      {select('bakeryId', 'Bakery', bakeries, { required: true })}
      {select('categoryId', 'Category', categories)}
      {select('subcategoryId', 'Subcategory', subcategories, { disabled: !form.categoryId })}
      <div className="form-group">
        <label htmlFor="imageUrl">Image URL:</label>
        <input
          type="text"
          inputMode="url"
          id="imageUrl"
          name="imageUrl"
          value={form.imageUrl}
          onChange={change}
          pattern="(https?:/)?/.+"
          title="Starts with https:// or, for a picture on this site, with /"
          maxLength={255}
          autoComplete="off"
        />
      </div>
    </AdminForm>
  );
};

AdminProductModal.propTypes = {
  product: PropTypes.object,
  bakeries: PropTypes.array.isRequired,
  categories: PropTypes.array.isRequired,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default AdminProductModal;
