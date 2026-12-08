// Load environment variables (Vite)
const {
  VITE_API_BASE_URL,
  VITE_THEME = 'light',
  VITE_PAGE_SIZE = '10',
} = import.meta.env;

// Root of the versioned backend API. Every service path is relative to it,
// e.g. apiClient.get('/bakeries') -> /api/v1/bakeries.
// Relative by default so the Vite proxy (dev) and nginx (prod) forward /api/*;
// set VITE_API_BASE_URL to e.g. https://api.example.com/api/v1 for a separate host.
export const API_BASE_URL = (VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');

// Application defaults, overridable via env
export const APP_DEFAULTS = {
  theme: VITE_THEME,             // 'light' or 'dark'
  pageSize: Number(VITE_PAGE_SIZE),
};