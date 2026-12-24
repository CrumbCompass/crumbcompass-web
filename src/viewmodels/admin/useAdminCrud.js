import { useCallback, useEffect, useMemo, useState } from 'react';
import apiClient from '../../services/api';
import { useNotification } from '../../store/NotificationContext';

const PAGE = 100; // the API's max limit

// The whole list, fresh from the API. Every list endpoint answers with a plain array.
export const readAll = async (path) => {
  const all = [];
  for (let skip = 0; ; skip += PAGE) {
    const page = await apiClient.get(`${path}?skip=${skip}&limit=${PAGE}`, false);
    all.push(...page);
    if (page.length < PAGE) return all;
  }
};

const matches = (text, term) => String(text ?? '').toLowerCase().includes(term.trim().toLowerCase());

// One admin list with search, a create/edit dialog and delete.
//   load      stable function that returns { rows, ...anything else the page needs }
//   path      API path for writes
//   noun      "Bakery", used in messages
//   searchIn  which text of a row the search box looks at
export const useAdminCrud = ({ load, path, noun, searchIn = (row) => row.name }) => {
  const { showSuccess, showError } = useNotification();
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [data, setData] = useState({ rows: [] });
  const [searchTerm, setSearchTerm] = useState('');
  // undefined: dialog closed, null: creating, a row: editing it
  const [editing, setEditing] = useState(undefined);

  const reload = useCallback(async () => {
    try {
      setData(await load());
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);

  // Runs a write, then drops the cached public lists and reads this one again
  const write = async (action, message) => {
    await action();
    apiClient.clearCache();
    showSuccess(message);
    await reload();
  };

  // The dialog's form shows what this throws
  const save = async (payload) => {
    await write(
      () => (editing ? apiClient.patch(`${path}/${editing.id}`, payload) : apiClient.post(path, payload)),
      `${noun} ${editing ? 'updated' : 'created'} successfully!`,
    );
    setEditing(undefined);
  };

  const remove = async (row) => {
    if (!window.confirm(`Are you sure you want to delete this ${noun.toLowerCase()}?`)) return;
    try {
      await write(() => apiClient.delete(`${path}/${row.id}`), `${noun} deleted successfully!`);
    } catch (error) {
      showError(`Failed to delete ${noun.toLowerCase()}: ${error.message}`);
    }
  };

  const rows = useMemo(
    () => (searchTerm.trim() ? data.rows.filter((row) => matches(searchIn(row), searchTerm)) : data.rows),
    [data.rows, searchTerm, searchIn],
  );

  return {
    status, data, rows, searchTerm, setSearchTerm,
    retry: () => { setStatus('loading'); reload(); },
    editing,
    isModalOpen: editing !== undefined,
    openCreate: () => setEditing(null),
    openEdit: setEditing,
    closeModal: () => setEditing(undefined),
    save, remove, write, showError,
  };
};
