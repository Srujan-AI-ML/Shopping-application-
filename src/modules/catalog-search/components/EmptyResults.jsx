import React from 'react';
import { Button } from '../../../shared/components/index.ts';
import { SimilarProducts } from './SimilarProducts.jsx';

/**
 * Empty-results fallback UI:
 * - Differentiates filter-induced zero results vs. search-query zero results
 * - Preserves "Did you mean: ..." spelling suggestion and search tips
 * - Renders contextual SimilarProducts (or "Popular products" fallback) below
 */
export function EmptyResults({
  activeQuery = '',
  didYouMean = null,
  hasActiveFilters = false,
  similarProducts = [],
  similarSourceStep = 'popular',
  similarMatchedCategory = null,
  viewMode = 'grid',
  isLoading = false,
  onAcceptDidYouMean = undefined,
  onClearFilters = undefined,
  onClearAll = undefined,
  onSelectProduct = undefined,
}) {
  const isFilterEmpty = Boolean(hasActiveFilters);

  const fallbackHeading =
    similarSourceStep === 'popular'
      ? 'Popular products'
      : 'But here are some similar products you might like';

  const fallbackSubtext =
    similarSourceStep !== 'popular' && similarMatchedCategory
      ? `Similar products in ${similarMatchedCategory}`
      : '';

  return (
    <div className="nrm-empty-wrapper">
      {!isLoading && (
        <div className="nrm-empty-state" role="status">
          <div className="nrm-empty-icon" aria-hidden="true">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="8.5" y1="11" x2="13.5" y2="11" />
            </svg>
          </div>

          <h2 className="nrm-empty-title">
            {isFilterEmpty
              ? activeQuery
                ? `No results match your filters for "${activeQuery}"`
                : 'No results match your filters'
              : activeQuery
                ? `No results for "${activeQuery}"`
                : 'No products found'}
          </h2>

          {didYouMean && onAcceptDidYouMean && (
            <p className="nrm-empty-did-you-mean">
              Did you mean:{' '}
              <button
                type="button"
                className="nrm-link-btn nrm-did-you-mean-btn"
                onClick={() => onAcceptDidYouMean(didYouMean)}
              >
                {didYouMean}
              </button>
              ?
            </p>
          )}

          <ul className="nrm-empty-tips">
            {isFilterEmpty ? (
              <li>Try clearing one or more filters to broaden your matching products.</li>
            ) : (
              <>
                <li>Check your spelling or try more general keywords (e.g., "headphones", "shoes", "coffee").</li>
                <li>Try browsing similar items below or clearing your search.</li>
              </>
            )}
          </ul>

          <div className="nrm-empty-actions">
            {isFilterEmpty && onClearFilters ? (
              <Button variant="primary" size="md" onClick={onClearFilters}>
                Clear all filters
              </Button>
            ) : null}
            {onClearAll && (!isFilterEmpty || activeQuery) ? (
              <Button
                variant={isFilterEmpty ? 'outline' : 'primary'}
                size="md"
                onClick={onClearAll}
              >
                {isFilterEmpty ? 'Reset search & filters' : 'Clear all filters'}
              </Button>
            ) : null}
          </div>
        </div>
      )}

      <SimilarProducts
        products={similarProducts}
        heading={fallbackHeading}
        subtext={fallbackSubtext}
        highlightQuery={activeQuery}
        viewMode={viewMode}
        isLoading={isLoading}
        skeletonCount={4}
        onSelectProduct={onSelectProduct}
      />
    </div>
  );
}
