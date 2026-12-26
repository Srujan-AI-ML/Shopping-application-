import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SEARCH_CATEGORIES, matchesCategoryFilter } from '../data/navigationData.js';
import { createProductPlaceholder, formatCurrency, splitHighlightParts } from '../utils/formatting.js';
import { getAutocompleteSuggestions } from '../../catalog-search/utils/fuzzyMatch.js';
import { useDebounce } from '../../catalog-search/hooks/useDebounce.js';
import { useRecentSearches } from '../../catalog-search/hooks/useRecentSearches.js';
import { ChevronDownIcon, CloseIcon, SearchIcon } from './Icons.jsx';

export function SearchBar({
  products = [],
  categories = [],
  query,
  category,
  currencyCode = 'INR',
  onQueryChange,
  onCategoryChange,
  onSubmitSearch,
  onSelectSuggestion,
  showCategorySelect = true,
  inputId = 'hn-search-input',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const debouncedQuery = useDebounce(query, 180);
  const { recentSearches, addSearch, removeSearch } = useRecentSearches();

  const categoryOptions = useMemo(() => {
    const merged = categories.length > 0 ? categories : SEARCH_CATEGORIES.filter((c) => c !== 'All');
    return ['All', ...Array.from(new Set(merged))];
  }, [categories]);

  const termSuggestions = useMemo(() => {
    const trimmed = debouncedQuery.trim();
    if (!trimmed) {
      return recentSearches.slice(0, 4).map((term) => ({
        kind: 'recent',
        id: `recent-${term}`,
        query: term,
        categoryScope: category !== 'All' ? category : null,
      }));
    }
    return getAutocompleteSuggestions(products, trimmed, category)
      .slice(0, 5)
      .map((item) => ({
        ...item,
        kind: 'query',
      }));
  }, [products, debouncedQuery, category, recentSearches]);

  const productSuggestions = useMemo(() => {
    const trimmed = debouncedQuery.trim().toLowerCase();
    const pool = products.filter((item) => matchesCategoryFilter(item, category));
    if (!trimmed) {
      return pool.slice(0, 4).map((product) => ({
        kind: 'product',
        id: `prod-${product.id}`,
        product,
      }));
    }
    return pool
      .filter((item) => {
        const haystack = `${item.title} ${item.brand} ${item.category}`.toLowerCase();
        return haystack.includes(trimmed);
      })
      .slice(0, 5)
      .map((product) => ({
        kind: 'product',
        id: `prod-${product.id}`,
        product,
      }));
  }, [products, debouncedQuery, category]);

  const allItems = useMemo(
    () => [...termSuggestions, ...productSuggestions],
    [termSuggestions, productSuggestions]
  );

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const triggerSearchSubmit = (rawQuery, nextCat) => {
    const cleaned = String(rawQuery || '').trim();
    if (cleaned) addSearch(cleaned);
    onSubmitSearch(cleaned, nextCat);
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleSelectItem = (item) => {
    if (item.kind === 'product') {
      onSelectSuggestion(item.product);
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    const nextCat = item.categoryScope || category;
    onQueryChange(item.query);
    triggerSearchSubmit(item.query, nextCat);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isOpen && activeIndex >= 0 && allItems[activeIndex]) {
      handleSelectItem(allItems[activeIndex]);
      return;
    }
    triggerSearchSubmit(query, category);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (allItems.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev < allItems.length - 1 ? prev + 1 : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : allItems.length - 1));
    }
  };

  return (
    <div className="hn-search-container" ref={containerRef}>
      <form className="hn-search-form" role="search" onSubmit={handleSubmit}>
        {showCategorySelect && (
          <div className="hn-search-select-wrap">
            <select
              className="hn-search-select"
              aria-label="Search category"
              value={category}
              onChange={(event) => {
                onCategoryChange(event.target.value);
                setActiveIndex(-1);
              }}
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <span className="hn-search-select-caret">
              <ChevronDownIcon size={12} />
            </span>
          </div>
        )}

        <input
          id={inputId}
          type="text"
          className="hn-search-input"
          value={query}
          placeholder="Search Norment products, brands, and deals..."
          autoComplete="off"
          aria-label="Search Norment"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={`${inputId}-listbox`}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            onQueryChange(event.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
        />

        {query && (
          <button
            type="button"
            className="hn-search-clear-btn"
            aria-label="Clear search query"
            onClick={() => {
              onQueryChange('');
              setActiveIndex(-1);
              setIsOpen(true);
            }}
          >
            <CloseIcon size={15} />
          </button>
        )}

        <button type="submit" className="hn-search-submit" aria-label="Submit search">
          <SearchIcon size={19} />
        </button>
      </form>

      {isOpen && (
        <ul
          id={`${inputId}-listbox`}
          className="hn-suggestions"
          role="listbox"
          aria-label="Product and query suggestions"
        >
          {allItems.length === 0 ? (
            <li className="hn-suggestion-empty">
              No matching products in &ldquo;{category}&rdquo; for &ldquo;{query}&rdquo;.
            </li>
          ) : (
            allItems.map((entry, idx) => {
              if (entry.kind === 'recent' || entry.kind === 'query') {
                return (
                  <li
                    key={entry.id}
                    role="option"
                    aria-selected={idx === activeIndex}
                    className={`hn-suggestion-item${idx === activeIndex ? ' is-active' : ''}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      handleSelectItem(entry);
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        display: 'inline-flex',
                        justifyContent: 'center',
                        color: '#565959',
                        flexShrink: 0,
                      }}
                      aria-hidden="true"
                    >
                      <SearchIcon size={15} />
                    </span>
                    <div className="hn-suggestion-body">
                      <div className="hn-suggestion-title">
                        {entry.kind === 'recent' ? (
                          <span>{entry.query}</span>
                        ) : (
                          entry.segments?.map((seg, sIdx) =>
                            seg.bold ? <strong key={sIdx}>{seg.text}</strong> : <span key={sIdx}>{seg.text}</span>
                          )
                        )}
                      </div>
                      <div className="hn-suggestion-meta">
                        <span>{entry.kind === 'recent' ? 'Recent search' : 'Search suggestion'}</span>
                        {entry.categoryScope && <span>in {entry.categoryScope}</span>}
                      </div>
                    </div>
                    {entry.kind === 'recent' && (
                      <button
                        type="button"
                        aria-label={`Remove ${entry.query}`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          removeSearch(entry.query);
                        }}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: '#565959',
                          cursor: 'pointer',
                          padding: '2px 6px',
                          fontSize: '1rem',
                        }}
                      >
                        ×
                      </button>
                    )}
                  </li>
                );
              }

              const item = entry.product;
              const titleParts = splitHighlightParts(item.title, query);
              const price = item.discountPrice ?? item.price;
              const imgSrc = item.images?.[0] || createProductPlaceholder(item.title);
              return (
                <li
                  key={entry.id}
                  role="option"
                  aria-selected={idx === activeIndex}
                  className={`hn-suggestion-item${idx === activeIndex ? ' is-active' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    handleSelectItem(entry);
                  }}
                >
                  <img
                    src={imgSrc}
                    alt=""
                    className="hn-suggestion-thumb"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = createProductPlaceholder(item.title);
                    }}
                  />
                  <div className="hn-suggestion-body">
                    <div className="hn-suggestion-title">
                      {titleParts.map((part, partIdx) =>
                        part.matched ? <mark key={partIdx}>{part.text}</mark> : <span key={partIdx}>{part.text}</span>
                      )}
                    </div>
                    <div className="hn-suggestion-meta">
                      <span>{item.brand}</span>
                      <span>in {item.category}</span>
                      <span className="hn-suggestion-price">{formatCurrency(price, currencyCode)}</span>
                    </div>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

export default SearchBar;
