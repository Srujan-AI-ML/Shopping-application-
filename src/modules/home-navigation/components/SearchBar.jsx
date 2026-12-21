import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SEARCH_CATEGORIES, matchesCategoryFilter } from '../data/navigationData.js';
import { createProductPlaceholder, formatCurrency, splitHighlightParts } from '../utils/formatting.js';
import { ChevronDownIcon, CloseIcon, SearchIcon } from './Icons.jsx';

export function SearchBar({
  products,
  query,
  category,
  currencyCode,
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

  const suggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const pool = products.filter((item) => matchesCategoryFilter(item, category));
    if (!trimmed) {
      return pool.slice(0, 6);
    }
    return pool
      .filter((item) => {
        const haystack = `${item.title} ${item.brand} ${item.category}`.toLowerCase();
        return haystack.includes(trimmed);
      })
      .slice(0, 7);
  }, [products, query, category]);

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

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
      onSelectSuggestion(suggestions[activeIndex]);
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    onSubmitSearch(query, category);
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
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
              {SEARCH_CATEGORIES.map((cat) => (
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
          placeholder="Search ShopSphere products, brands, and deals..."
          autoComplete="off"
          aria-label="Search ShopSphere"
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
          aria-label="Product suggestions"
        >
          {suggestions.length === 0 ? (
            <li className="hn-suggestion-empty">
              No matching products in &ldquo;{category}&rdquo; for &ldquo;{query}&rdquo;.
            </li>
          ) : (
            suggestions.map((item, idx) => {
              const titleParts = splitHighlightParts(item.title, query);
              const price = item.discountPrice ?? item.price;
              const imgSrc = item.images?.[0] || createProductPlaceholder(item.title);
              return (
                <li
                  key={item.id}
                  role="option"
                  aria-selected={idx === activeIndex}
                  className={`hn-suggestion-item${idx === activeIndex ? ' is-active' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    onSelectSuggestion(item);
                    setIsOpen(false);
                    setActiveIndex(-1);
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
