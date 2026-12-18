import React from 'react';
import { ProductGrid } from './ProductGrid.jsx';
import { Skeletons } from './Skeletons.jsx';

/**
 * Renders similar or popular fallback products in the same responsive ProductGrid,
 * supporting loading skeletons and accessible section semantics.
 */
export function SimilarProducts({
  products = [],
  heading = 'Similar products',
  subtext = '',
  highlightQuery = '',
  viewMode = 'grid',
  isLoading = false,
  skeletonCount = 4,
  onSelectProduct = undefined,
}) {
  if (!isLoading && (!products || products.length === 0)) {
    return null;
  }

  return (
    <section
      className="nrm-similar-section"
      aria-label={heading}
    >
      <div className="nrm-similar-header">
        <h3 className="nrm-similar-heading">{heading}</h3>
        {subtext && <p className="nrm-similar-subtext">{subtext}</p>}
      </div>

      {isLoading ? (
        <Skeletons count={skeletonCount} viewMode={viewMode} />
      ) : (
        <ProductGrid
          products={products}
          highlightQuery={highlightQuery}
          viewMode={viewMode}
          isLoading={false}
          onSelectProduct={onSelectProduct}
        />
      )}
    </section>
  );
}
