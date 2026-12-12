const STORAGE_KEY = 'mindflow_api_url';
const MODE_STORAGE_KEY = 'mindflow_connection_mode';

function stripTrailingSlash(url) {
  return url.replace(/\/+$/, '');
}

export function getSavedApiUrl() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveApiUrl(url) {
  try {
    const trimmed = stripTrailingSlash((url || '').trim());
    if (trimmed) {
      localStorage.setItem(STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function getSavedMode() {
  try {
    return localStorage.getItem(MODE_STORAGE_KEY) || 'auto';
  } catch {
    return 'auto';
  }
}

export function saveMode(mode) {
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
}

export function getDefaultApiUrl() {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) return stripTrailingSlash(envUrl.trim());
  return 'http://localhost:8000';
}

export function getApiBaseUrl(overrideUrl) {
  const candidate = (overrideUrl ?? getSavedApiUrl()) || getDefaultApiUrl();
  return stripTrailingSlash(candidate);
}

export function getWsUrl(overrideUrl) {
  const saved = (overrideUrl ?? getSavedApiUrl()).trim();
  if (!saved && import.meta.env.VITE_WS_URL) {
    return import.meta.env.VITE_WS_URL.trim();
  }
  const base = getApiBaseUrl(overrideUrl);
  const wsBase = base.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');
  return `${wsBase}/ws/stream`;
}
