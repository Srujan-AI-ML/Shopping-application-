import { useCallback, useState } from 'react';
import {
  addRecentSearch,
  clearRecentSearches,
  getRecentSearches,
  removeRecentSearch,
} from '../utils/recentSearches.js';

/**
 * Manages persisted recent search history in localStorage.
 */
export function useRecentSearches() {
  const [recentSearches, setRecentSearches] = useState(() => getRecentSearches());

  const addSearch = useCallback((term) => {
    setRecentSearches(addRecentSearch(term));
  }, []);

  const removeSearch = useCallback((term) => {
    setRecentSearches(removeRecentSearch(term));
  }, []);

  const clearAll = useCallback(() => {
    setRecentSearches(clearRecentSearches());
  }, []);

  return {
    recentSearches,
    addSearch,
    removeSearch,
    clearAll,
  };
}
