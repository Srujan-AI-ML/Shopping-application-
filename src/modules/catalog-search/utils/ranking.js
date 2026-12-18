/**
 * Search relevance ranking utilities for Norment Catalog & Search.
 */

import { normalizeText, tokenize } from './fuzzyMatch.js';

/**
 * Computes the search relevance score for a product against a user query.
 *
 * Ranking formula:
 *   Relevance = Title Match (highest weight)
 *             + Brand Match
 *             + Category Match
 *             + Description Supporting Match
 *             + Popularity Boost (rating * log10(reviewCount + 1))
 *
 * @param {object} product - Product object from src/shared/mockData/products.js
 * @param {string} query - User search query
 * @returns {number} Relevance score (0 indicates no match)
 */
export function calculateRelevanceScore(product, query) {
  const normQuery = normalizeText(query);
  const rating = typeof product.rating === 'number' ? product.rating : 0;
  const reviewCount = typeof product.reviewCount === 'number' ? product.reviewCount : 0;

  // Logarithmic boost prevents high review counts from overwhelming text relevance
  const popularityBoost = rating * Math.log10(reviewCount + 1) * 2.5;

  // When browsing with no search query, Featured order uses rating + review popularity
  if (!normQuery) {
    return Number((1 + popularityBoost).toFixed(4));
  }

  const titleNorm = normalizeText(product.title);
  const titleWords = titleNorm.split(/\s+/);
  const brandNorm = normalizeText(product.brand);
  const categoryNorm = normalizeText(product.category);
  const descNorm = normalizeText(product.description);

  const queryTokens = tokenize(normQuery);
  if (queryTokens.length === 0) {
    return Number((1 + popularityBoost).toFixed(4));
  }

  let textScore = 0;

  // 1. Phrase-level weights: Title > Brand > Category
  if (titleNorm.startsWith(normQuery)) textScore += 120;
  else if (titleNorm.includes(normQuery)) textScore += 85;

  if (brandNorm === normQuery) textScore += 75;
  else if (brandNorm.includes(normQuery)) textScore += 45;

  if (categoryNorm.includes(normQuery)) textScore += 35;

  // 2. Token-level weights (all query tokens must match at least one field)
  let matchedTokens = 0;
  for (const token of queryTokens) {
    let tokenScore = 0;

    if (titleWords.some((word) => word.startsWith(token))) tokenScore += 45;
    else if (titleNorm.includes(token)) tokenScore += 30;

    if (brandNorm === token) tokenScore += 32;
    else if (brandNorm.includes(token)) tokenScore += 22;

    if (categoryNorm.includes(token)) tokenScore += 18;
    if (tokenScore === 0 && descNorm.includes(token)) tokenScore += 6;

    if (tokenScore > 0) {
      matchedTokens += 1;
      textScore += tokenScore;
    }
  }

  if (matchedTokens < queryTokens.length) {
    return 0;
  }

  return Number((textScore + popularityBoost).toFixed(4));
}

/**
 * Returns top N popular in-stock products ordered by rating and review count.
 * @param {Array<object>} allProducts
 * @param {number} limit
 * @returns {Array<object>}
 */
export function getPopularProducts(allProducts, limit = 4) {
  return [...allProducts]
    .filter((p) => p.stock > 0)
    .sort((a, b) => calculateRelevanceScore(b, '') - calculateRelevanceScore(a, ''))
    .slice(0, limit);
}
