import React from 'react';

/**
 * Renders removable active filter chips above search results with a "Clear all" button.
 */
export function ActiveFilterChips({ activeChips, onClearAllFilters }) {
  if (!activeChips || activeChips.length === 0) return null;

  return (
    <div className="nrm-active-chips" aria-label="Active filters">
      {activeChips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          className="nrm-chip"
          onClick={chip.onRemove}
          aria-label={`Remove filter ${chip.label}`}
          title={`Remove filter: ${chip.label}`}
        >
          <span>{chip.label}</span>
          <span className="nrm-chip-x" aria-hidden="true">
            ×
          </span>
        </button>
      ))}
      <button
        type="button"
        className="nrm-link-btn nrm-chips-clear"
        onClick={onClearAllFilters}
      >
        Clear all
      </button>
    </div>
  );
}
