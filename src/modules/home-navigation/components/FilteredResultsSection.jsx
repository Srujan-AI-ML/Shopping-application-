import React, { useMemo, useState } from 'react';
import { getDiscountPercent } from '../utils/formatting.js';
import { CloseIcon } from './Icons.jsx';
import { ProductCard } from './ProductCard.jsx';

export function FilteredResultsSection({
  id = 'hn-results-section',
  activeFilterLabel,
  products,
  currencyCode,
  onClearFilter,
  onAddToCart,
  onSelectProduct,
}) {
  const [sortBy, setSortBy] = useState('featured');

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sortBy === 'price-asc') {
      list.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
    } else if (sortBy === 'discount') {
      list.sort(
        (a, b) =>
          getDiscountPercent(b.price, b.discountPrice) -
          getDiscountPercent(a.price, a.discountPrice)
      );
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    return list;
  }, [products, sortBy]);

  if (!activeFilterLabel) return null;

  return (
    <section id={id} className="hn-filtered-section" aria-label={`Results for ${activeFilterLabel}`}>
      <div className="hn-filtered-header">
        <div className="hn-filtered-title-wrap">
          <h3 className="hn-filtered-title">
            {sortedProducts.length} {sortedProducts.length === 1 ? 'result' : 'results'}
          </h3>
          <span className="hn-filter-chip">
            {activeFilterLabel}
          </span>
        </div>

        <div className="hn-filtered-controls">
          <select
            className="hn-sort-select"
            aria-label="Sort results"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="featured">Sort by: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount">Biggest Discount</option>
            <option value="rating">Avg. Customer Review</option>
          </select>

          <button type="button" className="hn-clear-filter-btn" onClick={onClearFilter}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <CloseIcon size={13} /> Clear
            </span>
          </button>
        </div>
      </div>

      {sortedProducts.length === 0 ? (
        <p style={{ margin: '12px 0', color: '#565959', fontSize: '0.92rem' }}>
          No products matched &ldquo;{activeFilterLabel}&rdquo;. Try clearing filters or searching a different keyword.
        </p>
      ) : (
        <div className="hn-filtered-grid">
          {sortedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currencyCode={currencyCode}
              onAddToCart={onAddToCart}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default FilteredResultsSection;
