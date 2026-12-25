// A review on its way to the API, kept in this browser tab. When the session turns out to
// have ended, services/api.js loads the login page and the form is gone; after logging in
// the same person finds the form as they left it.
const KEY = 'reviewDraft';

export const saveDraft = (draft, storage = globalThis.sessionStorage) => {
  try { storage.setItem(KEY, JSON.stringify(draft)); } catch { /* no storage: the review still posts */ }
};

export const clearDraft = (storage = globalThis.sessionStorage) => {
  try { storage.removeItem(KEY); } catch { /* nothing was kept */ }
};

export const readDraft = (userId, storage = globalThis.sessionStorage) => {
  try {
    const draft = JSON.parse(storage.getItem(KEY));
    return userId && draft?.userId === userId ? draft : null;
  } catch {
    return null;
  }
};

export const hasDraft = (storage = globalThis.sessionStorage) => {
  try { return storage.getItem(KEY) !== null; } catch { return false; }
};

// The router state that opens the form again (models/afterLogin.js)
export const draftIntent = (draft) =>
  draft && { from: draft.from, reviewIntent: true, reviewType: draft.kind, itemId: draft.itemId };
