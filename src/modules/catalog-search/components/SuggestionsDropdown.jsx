import React from 'react';

/**
 * Amazon-style autocomplete dropdown showing either:
 * - Recent searches (when input is focused and empty), each with an "x" delete button
 * - Ranked suggestions (prefix -> substring -> fuzzy) with untyped portions bolded
 */
export function SuggestionsDropdown({
  listboxId,
  isOpen,
  showRecentMode,
  dropdownItems,
  activeIndex,
  onHoverIndex,
  onSelectItem,
  onRemoveRecentSearch,
  onClearRecentSearches,
}) {
  if (!isOpen || dropdownItems.length === 0) return null;

  return (
    <div className="nrm-autocomplete-dropdown" id={listboxId} role="listbox">
      {showRecentMode && (
        <div className="nrm-autocomplete-header">
          <span>Recent searches</span>
          <button
            type="button"
            className="nrm-autocomplete-clear-all"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onClearRecentSearches}
          >
            Clear all
          </button>
        </div>
      )}

      <ul className="nrm-autocomplete-list">
        {dropdownItems.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <li
              key={item.id}
              id={item.id}
              role="option"
              aria-selected={isActive}
              className={`nrm-autocomplete-item ${isActive ? 'is-active' : ''}`}
              onMouseEnter={() => onHoverIndex(idx)}
              onMouseDown={(e) => {
                // Keep input focused until click selection runs
                e.preventDefault();
              }}
              onClick={() => onSelectItem(item)}
            >
              <span className="nrm-autocomplete-icon" aria-hidden="true">
                {item.kind === 'recent' ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <polyline points="12 7 12 12 15 14" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="7" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                )}
              </span>

              <span className="nrm-autocomplete-text">
                {item.kind === 'recent' ? (
                  <span className="nrm-recent-label">{item.query}</span>
                ) : (
                  <>
                    <span>
                      {item.segments.map((seg, sIdx) =>
                        seg.bold ? (
                          <strong key={sIdx}>{seg.text}</strong>
                        ) : (
                          <span key={sIdx}>{seg.text}</span>
                        )
                      )}
                    </span>
                    {item.categoryScope && (
                      <span className="nrm-autocomplete-scope">
                        {' '}
                        in <em>{item.categoryScope}</em>
                      </span>
                    )}
                  </>
                )}
              </span>

              {item.kind === 'recent' && (
                <button
                  type="button"
                  className="nrm-recent-remove-btn"
                  aria-label={`Remove "${item.query}" from recent searches`}
                  title="Remove"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveRecentSearch(item.query);
                  }}
                >
                  ×
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
