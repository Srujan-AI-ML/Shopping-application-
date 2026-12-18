const STORAGE_KEY = 'norment_recent_searches';
const MAX_RECENT_SEARCHES = 8;

/**
 * Safely reads recent searches from localStorage.
 * @returns {string[]}
 */
export function getRecentSearches() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return [];
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => typeof item === 'string' && item.trim().length > 0);
  } catch {
    return [];
  }
}

/**
 * Adds a search query to the top of recent searches (deduplicated, case-insensitive).
 * @param {string} query
 * @returns {string[]}
 */
export function addRecentSearch(query) {
  const trimmed = typeof query === 'string' ? query.trim() : '';
  if (!trimmed) return getRecentSearches();

  const existing = getRecentSearches();
  const next = [
    trimmed,
    ...existing.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
  ].slice(0, MAX_RECENT_SEARCHES);

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota or privacy-mode errors
  }

  return next;
}

/**
 * Removes a single search entry from recent searches.
 * @param {string} query
 * @returns {string[]}
 */
export function removeRecentSearch(query) {
  const existing = getRecentSearches();
  const next = existing.filter((item) => item !== query);

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage errors
  }

  return next;
}

/**
 * Clears all stored recent searches.
 * @returns {string[]}
 */
export function clearRecentSearches() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}
