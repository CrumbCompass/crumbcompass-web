import { useSyncExternalStore } from 'react';
import apiClient from '../services/api';

let version = 0;
const listeners = new Set();
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const current = () => version;

// Call after a review is posted or deleted: every score already loaded is old now.
export const scoresChanged = () => {
  apiClient.clearCache();
  version += 1;
  listeners.forEach((listener) => listener());
};

// A number that goes up with each change. As an effect dependency it reloads the page's scores.
export const useScoresVersion = () => useSyncExternalStore(subscribe, current, current);

// A failed reload in the background keeps what is on the page.
export const keepReady = (next) => (old) => (next.status === 'error' && old.status === 'ready' ? old : next);
