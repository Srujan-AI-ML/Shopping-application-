/**
 * Sorting utilities for Norment Catalog & Search.
 */

import { getEffectivePrice } from './formatting.js';

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Avg. Customer Review' },
];

/**
 * Sorts filtered products according to the selected sort mode.
 * Featured uses the precomputed relevance scores (title/brand/category + rating/reviews).
 *
 * @param {Array<object>} products
 * @param {string} sortBy
 * @param {Map<string, number>} scoreById
 * @returns {Array<object>}
 */
export function sortProducts(products, sortBy = 'featured', scoreById = new Map()) {
  return [...products].sort((a, b) => {
    const priceA = getEffectivePrice(a);
    const priceB = getEffectivePrice(b);

    switch (sortBy) {
      case 'price-asc':
        return priceA - priceB;
      case 'price-desc':
        return priceB - priceA;
      case 'rating-desc':
        if (b.rating !== a.rating) return b.rating - a.rating;
        return (b.reviewCount || 0) - (a.reviewCount || 0);
      case 'featured':
      default:
        return (scoreById.get(b.id) || 0) - (scoreById.get(a.id) || 0);
    }
  });
}
