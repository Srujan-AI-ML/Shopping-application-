import React from 'react';
import { ProductCard } from './ProductCard.jsx';
import { Skeletons } from './Skeletons.jsx';

/**
 * Responsive 1-4 column product grid with Grid / List view and skeleton loading state.
 */
export function ProductGrid({
  products,
  highlightQuery = '',
  viewMode = 'grid',
  isLoading = false,
  skeletonCount = 8,
  onSelectProduct = undefined,
}) {
  if (isLoading) {
    return <Skeletons count={skeletonCount} viewMode={viewMode} />;
  }

  return (
    <div
      className={`nrm-product-grid ${viewMode === 'list' ? 'is-list' : 'is-grid'}`}
      role="list"
      aria-label="Search results"
    >
      {products.map((product) => (
        <div key={product.id} role="listitem" className="nrm-grid-item">
          <ProductCard
            product={product}
            highlightQuery={highlightQuery}
            viewMode={viewMode}
            onSelectProduct={onSelectProduct}
          />
        </div>
      ))}
    </div>
  );
}
