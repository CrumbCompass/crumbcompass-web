import { useCallback, useEffect, useMemo, useState } from 'react';
import apiClient from '../../services/api';
import { useNotification } from '../../store/NotificationContext';
import { useLatest } from '../useLatest';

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
  // null: closed. Otherwise { row }, and row is null while creating
  const [dialog, setDialog] = useState(null);
  const start = useLatest();

  const reload = useCallback(async () => {
    const isLatest = start();
    try {
      const next = await load();
      if (!isLatest()) return;
      setData(next);
      setStatus('ready');
    } catch {
      if (isLatest()) setStatus('error');
    }
  }, [load, start]);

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
    const editing = dialog?.row;
    await write(
      () => (editing ? apiClient.patch(`${path}/${editing.id}`, payload) : apiClient.post(path, payload)),
      `${noun} ${editing ? 'updated' : 'created'} successfully!`,
    );
    // By now another dialog may be open: leave that one alone
    setDialog((open) => (open === dialog ? null : open));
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
    editing: dialog?.row ?? null,
    isModalOpen: dialog !== null,
    openCreate: () => setDialog({ row: null }),
    openEdit: (row) => setDialog({ row }),
    closeModal: () => setDialog(null),
    save, remove, write, showError,
  };
};
