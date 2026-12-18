import React from 'react';

/**
 * Accessible loading skeleton placeholders matching Grid and List product layouts.
 */
export function Skeletons({ count = 8, viewMode = 'grid' }) {
  return (
    <div
      className={`nrm-product-grid ${viewMode === 'list' ? 'is-list' : 'is-grid'}`}
      aria-busy="true"
      aria-label="Loading search results"
      role="status"
    >
      <span className="nrm-sr-only">Loading products...</span>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`nrm-skeleton-card ${viewMode === 'list' ? 'is-list' : 'is-grid'}`}
          aria-hidden="true"
        >
          <div className="nrm-skeleton-media nrm-shimmer" />
          <div className="nrm-skeleton-body">
            <div className="nrm-skeleton-line is-short nrm-shimmer" />
            <div className="nrm-skeleton-line is-title nrm-shimmer" />
            <div className="nrm-skeleton-line is-medium nrm-shimmer" />
            <div className="nrm-skeleton-line is-price nrm-shimmer" />
            <div className="nrm-skeleton-btn nrm-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}
