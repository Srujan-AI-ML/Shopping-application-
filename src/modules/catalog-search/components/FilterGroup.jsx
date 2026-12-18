import React from 'react';

/**
 * Reusable collapsible filter section wrapper for FilterSidebar.
 */
export function FilterGroup({ title, isOpen, onToggle, isLast = false, children }) {
  return (
    <section className={`nrm-filter-group ${isLast ? 'nrm-filter-group-last' : ''}`}>
      <button
        type="button"
        className="nrm-filter-collapse-btn"
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <span className="nrm-filter-heading">{title}</span>
        <span className="nrm-collapse-chevron" aria-hidden="true">
          {isOpen ? '▾' : '▸'}
        </span>
      </button>

      {isOpen && <div className="nrm-filter-content">{children}</div>}
    </section>
  );
}
