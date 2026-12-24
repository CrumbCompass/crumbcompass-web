import { useCallback, useEffect, useState } from 'react';
import apiClient from '../../services/api';
import { useNotification } from '../../store/NotificationContext';

export const useAdminCategoryManager = () => {
  const { showSuccess } = useNotification();
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [categories, setCategories] = useState([]);
  // { type: 'category' | 'subcategory' | 'manage' | 'deleteCategory' | 'deleteSubcategory', item, categoryId }
  const [dialog, setDialog] = useState(null);

  const reload = useCallback(async () => {
    try {
      setCategories(await apiClient.get('/categories/', false));
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  // Subcategory dialogs go back to their category's list
  const after = (old) => (/subcategory/i.test(old?.type) ? { type: 'manage', categoryId: old.categoryId } : null);
  const closeDialog = () => setDialog(after);

  // The dialog's form shows what this throws
  const run = async (action, message) => {
    await action();
    apiClient.clearCache();
    showSuccess(message);
    // By now another dialog may be open: leave that one alone
    setDialog((open) => (open === dialog ? after(open) : open));
    await reload();
  };

  const save = (path, noun, payload) => {
    const id = dialog.item?.id;
    return run(
      () => (id ? apiClient.patch(`${path}/${id}`, payload) : apiClient.post(path, payload)),
      `${noun} ${id ? 'updated' : 'created'} successfully`,
    );
  };

  return {
    status, categories, dialog, closeDialog,
    category: categories.find((c) => c.id === dialog?.categoryId) ?? null,
    retry: () => { setStatus('loading'); reload(); },
    open: (type, { item = null, categoryId = null } = {}) => setDialog({ type, item, categoryId }),
    openCreate: () => setDialog({ type: 'category', item: null }),
    saveCategory: (name) => save('/categories', 'Category', { name }),
    saveSubcategory: (name) => save('/categories/subcategories', 'Subcategory', { name, categoryId: dialog.categoryId }),
    deleteCategory: () => run(() => apiClient.delete(`/categories/${dialog.item.id}`), 'Category deleted successfully'),
    deleteSubcategory: () =>
      run(() => apiClient.delete(`/categories/subcategories/${dialog.item.id}`), 'Subcategory deleted successfully'),
  };
};
