import { useState } from 'react';
import PropTypes from 'prop-types';
import { Plus } from 'lucide-react';
import Modal from '../Modal';
import AdminForm from './AdminForm';
import AdminSection from './AdminSection';
import AdminTable, { RowActions } from './AdminTable';
import { useAdminCategoryManager } from '../../viewmodels/admin/useAdminCategoryManager';

const NameForm = ({ item = null, parent = null, onSave, onCancel }) => {
  const [name, setName] = useState(item?.name ?? '');
  return (
    <AdminForm onSave={() => onSave(name.trim())} onCancel={onCancel} saveLabel="Save">
      {parent && <p className="admin-about">Parent Category: <strong>{parent}</strong></p>}
      <div className="form-group">
        <label htmlFor="name">Name:</label>
        <input type="text" id="name" name="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={50} autoComplete="off" autoFocus required />
      </div>
    </AdminForm>
  );
};

NameForm.propTypes = {
  item: PropTypes.object,
  parent: PropTypes.string,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

const DeleteForm = ({ item, noun, warning = null, onDelete, onCancel }) => (
  <AdminForm onSave={onDelete} onCancel={onCancel} saveLabel="Delete">
    <p>Are you sure you want to delete &quot;{item.name}&quot;?</p>
    {warning && <p className="admin-warning">{warning}</p>}
    <label className="admin-check">
      <input type="checkbox" autoFocus required /> Yes, I want to delete this {noun}
    </label>
  </AdminForm>
);

DeleteForm.propTypes = {
  item: PropTypes.object.isRequired,
  noun: PropTypes.string.isRequired,
  warning: PropTypes.string,
  onDelete: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

const AdminCategoriesManager = () => {
  const vm = useAdminCategoryManager();
  const { dialog, category, open } = vm;
  const item = dialog?.item;

  const dialogs = {
    category: () => ({
      title: item ? 'Edit Category' : 'Create Category',
      body: <NameForm item={item} onSave={vm.saveCategory} onCancel={vm.closeDialog} />,
    }),
    subcategory: () => ({
      title: item ? 'Edit Subcategory' : 'Create Subcategory',
      body: <NameForm item={item} parent={category?.name} onSave={vm.saveSubcategory} onCancel={vm.closeDialog} />,
    }),
    deleteCategory: () => ({
      title: 'Delete Category',
      body: (
        <DeleteForm
          item={item}
          noun="category"
          warning="Warning: This will also delete all subcategories associated with this category!"
          onDelete={vm.deleteCategory}
          onCancel={vm.closeDialog}
        />
      ),
    }),
    deleteSubcategory: () => ({
      title: 'Delete Subcategory',
      body: <DeleteForm item={item} noun="subcategory" onDelete={vm.deleteSubcategory} onCancel={vm.closeDialog} />,
    }),
    manage: () => ({
      title: `Subcategories of ${category?.name ?? ''}`,
      body: (
        <>
          <button type="button" className="btn btn-sm admin-add" autoFocus onClick={() => open('subcategory', { categoryId: category.id })}>
            <Plus size={18} aria-hidden="true" />Add Subcategory
          </button>
          <AdminTable label="Subcategories" columns={['ID', 'Name', 'Actions']} empty="No subcategories found.">
            {(category?.subcategories ?? []).map((sub) => (
              <tr key={sub.id}>
                <td>{sub.id}</td>
                <th scope="row">{sub.name}</th>
                <td>
                  <RowActions
                    name={sub.name}
                    onEdit={() => open('subcategory', { item: sub, categoryId: category.id })}
                    onDelete={() => open('deleteSubcategory', { item: sub, categoryId: category.id })}
                  />
                </td>
              </tr>
            ))}
          </AdminTable>
        </>
      ),
    }),
  };
  const { title, body } = dialog ? dialogs[dialog.type]() : {};

  return (
    <AdminSection title="Manage Product Categories" action="Create New Category" vm={vm}>
      <AdminTable label="Product categories" columns={['ID', 'Name', 'Subcategories', 'Actions']} empty="No categories found.">
        {vm.categories.map((row) => (
          <tr key={row.id}>
            <td>{row.id}</td>
            <th scope="row">{row.name}</th>
            <td>{row.subcategories?.length ?? 0}</td>
            <td>
              <RowActions name={row.name} onEdit={() => open('category', { item: row })} onDelete={() => open('deleteCategory', { item: row })}>
                <button type="button" onClick={() => open('manage', { categoryId: row.id })} aria-label={`Manage subcategories of ${row.name}`}>
                  Manage
                </button>
              </RowActions>
            </td>
          </tr>
        ))}
      </AdminTable>
      <Modal isOpen={Boolean(dialog)} onClose={vm.closeDialog} title={title}>
        <div key={`${dialog?.type}${item?.id ?? ''}`}>{body}</div>
      </Modal>
    </AdminSection>
  );
};

export default AdminCategoriesManager;
