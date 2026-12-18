import React, { useEffect, useId, useRef, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce.js';
import { getAutocompleteSuggestions } from '../utils/fuzzyMatch.js';
import { SuggestionsDropdown } from './SuggestionsDropdown.jsx';

/**
 * Norment header search bar with department scope selector,
 * 200ms debounced autocomplete (via SuggestionsDropdown), recent searches,
 * and full keyboard navigation.
 */
export function SearchBar({
  products,
  categories,
  inputValue,
  onInputChange,
  categoryScope,
  onCategoryScopeChange,
  onSubmitSearch,
  recentSearches,
  onRemoveRecentSearch,
  onClearRecentSearches,
  onResetHome,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debouncedInput = useDebounce(inputValue, 200);

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const listboxId = useId();

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const trimmedInput = inputValue.trim();
  const trimmedDebounced = debouncedInput.trim();
  const showRecentMode = trimmedInput.length === 0;

  const suggestions =
    !showRecentMode && trimmedDebounced.length >= 1
      ? getAutocompleteSuggestions(products, trimmedDebounced, categoryScope)
      : [];

  const dropdownItems = showRecentMode
    ? recentSearches.map((term) => ({
        id: `recent-${term}`,
        kind: 'recent',
        query: term,
        categoryScope: null,
      }))
    : suggestions.map((sug) => ({
        ...sug,
        kind: 'suggestion',
      }));

  const shouldShowDropdown = isOpen && dropdownItems.length > 0;

  const handleSelectItem = (item) => {
    const nextScope = item.categoryScope || categoryScope;
    setIsOpen(false);
    setActiveIndex(-1);
    onSubmitSearch(item.query, nextScope);
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    if (shouldShowDropdown && activeIndex >= 0 && dropdownItems[activeIndex]) {
      handleSelectItem(dropdownItems[activeIndex]);
      return;
    }
    setIsOpen(false);
    setActiveIndex(-1);
    onSubmitSearch(inputValue, categoryScope);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      if (dropdownItems.length > 0) setIsOpen(true);
      return;
    }

    if (!shouldShowDropdown) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % dropdownItems.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? dropdownItems.length - 1 : prev - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0 && dropdownItems[activeIndex]) {
      event.preventDefault();
      handleSelectItem(dropdownItems[activeIndex]);
    }
  };

  const handleClearInput = () => {
    onInputChange('');
    setActiveIndex(-1);
    setIsOpen(true);
    inputRef.current?.focus();
  };

  return (
    <header className="nrm-header">
      <div className="nrm-header-inner">
        <button
          type="button"
          className="nrm-logo"
          onClick={() => {
            setIsOpen(false);
            setActiveIndex(-1);
            onResetHome();
          }}
          aria-label="Norment Home - Reset search and filters"
        >
          <span className="nrm-logo-word">norment</span>
          <span className="nrm-logo-smile" aria-hidden="true" />
        </button>

        <div className="nrm-search-wrapper" ref={containerRef}>
          <form
            className="nrm-search-form"
            role="search"
            onSubmit={handleFormSubmit}
            aria-label="Search Norment catalog"
          >
            <label htmlFor="nrm-category-select" className="nrm-sr-only">
              Search department
            </label>
            <select
              id="nrm-category-select"
              className="nrm-category-select"
              value={categoryScope}
              onChange={(e) => {
                onCategoryScopeChange(e.target.value);
                setActiveIndex(-1);
              }}
              aria-label="Search in department"
            >
              <option value="All">All</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="nrm-search-input-wrap">
              <input
                ref={inputRef}
                type="text"
                className="nrm-search-input"
                placeholder="Search Norment products, brands, and categories..."
                value={inputValue}
                onFocus={() => setIsOpen(true)}
                onChange={(e) => {
                  onInputChange(e.target.value);
                  setIsOpen(true);
                  setActiveIndex(-1);
                }}
                onKeyDown={handleKeyDown}
                role="combobox"
                aria-label="Search products"
                aria-expanded={shouldShowDropdown}
                aria-autocomplete="list"
                aria-controls={listboxId}
                aria-activedescendant={
                  activeIndex >= 0 && dropdownItems[activeIndex]
                    ? dropdownItems[activeIndex].id
                    : undefined
                }
              />

              {inputValue.length > 0 && (
                <button
                  type="button"
                  className="nrm-clear-input-btn"
                  onClick={handleClearInput}
                  aria-label="Clear search query"
                  title="Clear"
                >
                  ×
                </button>
              )}
            </div>

            <button
              type="submit"
              className="nrm-search-submit-btn"
              aria-label="Submit search"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </form>

          <SuggestionsDropdown
            listboxId={listboxId}
            isOpen={shouldShowDropdown}
            showRecentMode={showRecentMode}
            dropdownItems={dropdownItems}
            activeIndex={activeIndex}
            onHoverIndex={setActiveIndex}
            onSelectItem={handleSelectItem}
            onRemoveRecentSearch={onRemoveRecentSearch}
            onClearRecentSearches={() => {
              onClearRecentSearches();
              setIsOpen(false);
            }}
          />
        </div>
      </div>
    </header>
  );
}
