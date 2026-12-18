/**
 * Multi-faceted filtering and disjunctive facet counting utilities.
 * Rule: Multi-select within the same group uses OR; across different groups uses AND.
 */

import { getEffectivePrice } from './formatting.js';

/**
 * Evaluates whether a product passes active filter groups.
 * Passing `excludeGroup` allows computing disjunctive facet counts per group.
 * @param {object} product
 * @param {object} filters
 * @param {string | null} excludeGroup
 * @returns {boolean}
 */
export function matchesFilters(product, filters, excludeGroup = null) {
  const {
    selectedCategories = [],
    selectedBrands = [],
    parsedMin = null,
    parsedMax = null,
    minRating = 0,
    inStockOnly = false,
  } = filters;

  // OR within selectedCategories
  if (
    excludeGroup !== 'category' &&
    selectedCategories.length > 0 &&
    !selectedCategories.includes(product.category)
  ) {
    return false;
  }

  // OR within selectedBrands
  if (
    excludeGroup !== 'brand' &&
    selectedBrands.length > 0 &&
    !selectedBrands.includes(product.brand)
  ) {
    return false;
  }

  if (excludeGroup !== 'price') {
    const effectivePrice = getEffectivePrice(product);
    if (parsedMin !== null && effectivePrice < parsedMin) return false;
    if (parsedMax !== null && effectivePrice > parsedMax) return false;
  }

  if (excludeGroup !== 'rating' && minRating > 0 && product.rating < minRating) {
    return false;
  }

  if (excludeGroup !== 'stock' && inStockOnly && product.stock <= 0) {
    return false;
  }

  return true;
}

/**
 * Parses numeric price bounds and applies all active filters to matched products.
 * @param {Array<object>} matchedProducts
 * @param {object} rawFilters
 */
export function filterProducts(matchedProducts, rawFilters) {
  const parsedMin =
    rawFilters.minPrice !== '' && !Number.isNaN(Number(rawFilters.minPrice))
      ? Number(rawFilters.minPrice)
      : null;
  const parsedMax =
    rawFilters.maxPrice !== '' && !Number.isNaN(Number(rawFilters.maxPrice))
      ? Number(rawFilters.maxPrice)
      : null;

  const filterSpec = {
    selectedCategories: rawFilters.selectedCategories || [],
    selectedBrands: rawFilters.selectedBrands || [],
    parsedMin,
    parsedMax,
    minRating: rawFilters.minRating || 0,
    inStockOnly: Boolean(rawFilters.inStockOnly),
  };

  return {
    filterSpec,
    filtered: matchedProducts.filter((p) => matchesFilters(p, filterSpec)),
  };
}

/**
 * Computes disjunctive facet counts so sidebar counts update live with current results.
 * @param {Array<object>} matchedProducts
 * @param {object} filterSpec
 */
export function computeDisjunctiveFacets(matchedProducts, filterSpec) {
  const categoryCounts = new Map();
  const brandCounts = new Map();
  const ratingCounts = { 4: 0, 3: 0, 2: 0, 1: 0 };
  let inStockCount = 0;

  matchedProducts.forEach((p) => {
    if (matchesFilters(p, filterSpec, 'category')) {
      categoryCounts.set(p.category, (categoryCounts.get(p.category) || 0) + 1);
    }
    if (matchesFilters(p, filterSpec, 'brand')) {
      brandCounts.set(p.brand, (brandCounts.get(p.brand) || 0) + 1);
    }
    if (matchesFilters(p, filterSpec, 'rating')) {
      if (p.rating >= 4) ratingCounts[4] += 1;
      if (p.rating >= 3) ratingCounts[3] += 1;
      if (p.rating >= 2) ratingCounts[2] += 1;
      if (p.rating >= 1) ratingCounts[1] += 1;
    }
    if (matchesFilters(p, filterSpec, 'stock') && p.stock > 0) {
      inStockCount += 1;
    }
  });

  return {
    categories: Array.from(categoryCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    brands: Array.from(brandCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    ratings: ratingCounts,
    inStockCount,
  };
}
