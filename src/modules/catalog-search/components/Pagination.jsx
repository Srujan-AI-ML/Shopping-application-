import React from 'react';
import { buildPageItems } from '../utils/pagination.js';

/**
 * Amazon-style pagination bar with Previous/Next, numbered page buttons with ellipsis,
 * and items-per-page selector (default 24).
 */
export function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
  onPageSizeChange,
}) {
  if (total === 0) return null;

  const pageItems = buildPageItems(page, totalPages);

  return (
    <nav className="nrm-pagination-bar" aria-label="Search results pagination">
      <div className="nrm-pagination-controls">
        <button
          type="button"
          className="nrm-page-btn nrm-page-nav"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          ‹ Previous
        </button>

        {pageItems.map((item, idx) =>
          item === 'ellipsis' ? (
            <span key={`ellipsis-${idx}`} className="nrm-page-ellipsis" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`nrm-page-btn ${item === page ? 'is-current' : ''}`}
              aria-current={item === page ? 'page' : undefined}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          className="nrm-page-btn nrm-page-nav"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next ›
        </button>
      </div>

      <label className="nrm-pagesize-label">
        <span>Items per page:</span>
        <select
          className="nrm-pagesize-select"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          aria-label="Results per page"
        >
          <option value={8}>8</option>
          <option value={12}>12</option>
          <option value={24}>24</option>
          <option value={48}>48</option>
        </select>
      </label>
    </nav>
  );
}
