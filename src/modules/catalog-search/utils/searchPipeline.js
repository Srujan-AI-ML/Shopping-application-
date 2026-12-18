/**
 * End-to-end client-side search pipeline composing ranking, typo correction,
 * disjunctive facet counting, filtering, sorting, and pagination.
 */

import { getDidYouMeanQuery } from './fuzzyMatch.js';
import { calculateRelevanceScore } from './ranking.js';
import { computeDisjunctiveFacets, filterProducts } from './filtering.js';
import { sortProducts } from './sorting.js';
import { paginateItems } from './pagination.js';

/**
 * Executes a full catalog query over mock products.
 * @param {Array<object>} allProducts
 * @param {object} params
 */
export function executeCatalogSearch(allProducts, params = {}) {
  const {
    query = '',
    categoryScope = 'All',
    selectedCategories = [],
    selectedBrands = [],
    minPrice = '',
    maxPrice = '',
    minRating = 0,
    inStockOnly = false,
    sortBy = 'featured',
    page = 1,
    pageSize = 24,
    disableAutoCorrect = false,
  } = params;

  const trimmedQuery = String(query || '').trim();
  const baseByScope =
    categoryScope && categoryScope !== 'All'
      ? allProducts.filter((p) => p.category === categoryScope)
      : allProducts;

  let effectiveQuery = trimmedQuery;
  let didYouMean = null;
  let autoCorrectedFrom = null;

  // Step 1: Rank products by relevance
  let scoredMatches = baseByScope
    .map((product) => ({
      product,
      score: calculateRelevanceScore(product, trimmedQuery),
    }))
    .filter((entry) => entry.score > 0);

  // Step 2: Typo tolerance fallback when exact tokens yield zero matches
  if (trimmedQuery) {
    const suggestedCorrection = getDidYouMeanQuery(trimmedQuery, baseByScope);
    if (scoredMatches.length === 0 && suggestedCorrection && !disableAutoCorrect) {
      const correctedMatches = baseByScope
        .map((product) => ({
          product,
          score: calculateRelevanceScore(product, suggestedCorrection),
        }))
        .filter((entry) => entry.score > 0);

      if (correctedMatches.length > 0) {
        scoredMatches = correctedMatches;
        autoCorrectedFrom = trimmedQuery;
        effectiveQuery = suggestedCorrection;
      }
    } else if (suggestedCorrection) {
      didYouMean = suggestedCorrection;
    }
  }

  const matchedProducts = scoredMatches.map((entry) => entry.product);
  const scoreById = new Map(scoredMatches.map((entry) => [entry.product.id, entry.score]));

  // Step 3: Filter & compute live disjunctive facet counts
  const { filterSpec, filtered } = filterProducts(matchedProducts, {
    selectedCategories,
    selectedBrands,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
  });
  const facets = computeDisjunctiveFacets(matchedProducts, filterSpec);

  // Step 4: Sort filtered matches
  const sorted = sortProducts(filtered, sortBy, scoreById);

  // Step 5: Paginate
  const pagination = paginateItems(sorted, page, pageSize);

  return {
    ...pagination,
    effectiveQuery,
    didYouMean,
    autoCorrectedFrom,
    facets,
  };
}
