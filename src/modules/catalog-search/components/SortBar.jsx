import React from 'react';
import { SORT_OPTIONS } from '../utils/sorting.js';
import { ActiveFilterChips } from './ActiveFilterChips.jsx';

/**
 * Results count sub-bar with sort dropdown, grid/list toggle,
 * mobile filter drawer trigger, and removable active filter chips.
 */
export function SortBar({
  startItem,
  endItem,
  total,
  activeQuery,
  categoryScope,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  activeChips,
  onClearAllFilters,
  onOpenMobileFilters,
}) {
  return (
    <div className="nrm-sortbar-wrap">
      <div className="nrm-sortbar">
        <div className="nrm-results-summary">
          <button
            type="button"
            className="nrm-mobile-filters-btn"
            onClick={onOpenMobileFilters}
            aria-label="Open filters drawer"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="7" y1="12" x2="17" y2="12" />
              <line x1="10" y1="18" x2="14" y2="18" />
            </svg>
            Filters
          </button>

          <p className="nrm-results-count">
            {total === 0 ? (
              <>
                No results
                {activeQuery ? (
                  <>
                    {' '}
                    for <strong className="nrm-results-query">"{activeQuery}"</strong>
                  </>
                ) : null}
              </>
            ) : (
              <>
                <span>
                  {startItem}-{endItem} of {total} {total === 1 ? 'result' : 'results'}
                </span>
                {categoryScope && categoryScope !== 'All' && (
                  <span> in {categoryScope}</span>
                )}
                {activeQuery ? (
                  <>
                    {' '}
                    for <strong className="nrm-results-query">"{activeQuery}"</strong>
                  </>
                ) : null}
              </>
            )}
          </p>
        </div>

        <div className="nrm-sortbar-controls">
          <div className="nrm-view-toggle" role="group" aria-label="Layout view">
            <button
              type="button"
              className={`nrm-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
              onClick={() => onViewModeChange('grid')}
              aria-pressed={viewMode === 'grid'}
              title="Grid view"
              aria-label="Grid view"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="3" y="3" width="8" height="8" rx="1.5" />
                <rect x="13" y="3" width="8" height="8" rx="1.5" />
                <rect x="3" y="13" width="8" height="8" rx="1.5" />
                <rect x="13" y="13" width="8" height="8" rx="1.5" />
              </svg>
            </button>
            <button
              type="button"
              className={`nrm-view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
              onClick={() => onViewModeChange('list')}
              aria-pressed={viewMode === 'list'}
              title="List view"
              aria-label="List view"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="3" y="4" width="18" height="4" rx="1.5" />
                <rect x="3" y="10" width="18" height="4" rx="1.5" />
                <rect x="3" y="16" width="18" height="4" rx="1.5" />
              </svg>
            </button>
          </div>

          <label className="nrm-sort-label">
            <span>Sort by:</span>
            <select
              className="nrm-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort search results"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <ActiveFilterChips
        activeChips={activeChips}
        onClearAllFilters={onClearAllFilters}
      />
    </div>
  );
}
