/**
 * Client-side similar products engine for empty-state and low-result fallbacks.
 *
 * Similarity pipeline (runs in order, stopping once `limit` candidates are filled):
 * 1. Fuzzy-correct the query (reusing getDidYouMeanQuery) and score matches.
 * 2. Split query into individual words and match products containing ANY word (OR logic)
 *    in title, brand, or category.
 * 3. Identify the dominant category of those closest matches (or user's selected
 *    department) and pull top-rated products from that same category.
 * 4. If still empty, fall back to popular in-stock products across all categories.
 */

import { getDidYouMeanQuery, normalizeText, tokenize } from './fuzzyMatch.js';
import { calculateRelevanceScore, getPopularProducts } from './ranking.js';

/**
 * Scores how similar a candidate product is to the query tokens and target category/brand.
 *
 * Formula:
 *   similarity = titleWordOverlap + brandMatch + categoryMatch + ratingReviewBoost
 *
 * @param {object} product
 * @param {string[]} queryTokens
 * @param {string | null} targetCategory
 * @param {Set<string>} targetBrands
 * @returns {number}
 */
function scoreCandidateSimilarity(product, queryTokens, targetCategory, targetBrands) {
  const titleNorm = normalizeText(product.title);
  const brandNorm = normalizeText(product.brand);
  const categoryNorm = normalizeText(product.category);

  let score = 0;

  // Word overlap in title (highest signal), brand, and category
  for (const token of queryTokens) {
    if (titleNorm.includes(token)) score += 35;
    if (brandNorm.includes(token)) score += 20;
    if (categoryNorm.includes(token)) score += 15;
  }

  // Same category and same brand cohesion boost
  if (targetCategory && product.category === targetCategory) {
    score += 18;
  }
  if (targetBrands.size > 0 && targetBrands.has(product.brand)) {
    score += 15;
  }

  // Rating and review count boost
  const rating = typeof product.rating === 'number' ? product.rating : 0;
  const reviewCount = typeof product.reviewCount === 'number' ? product.reviewCount : 0;
  score += rating * Math.log10(reviewCount + 1) * 2.5;

  return Number(score.toFixed(4));
}

/**
 * Internal implementation returning both the ranked similar items and metadata
 * describing which step produced them (used for contextual UI headings).
 *
 * @param {string} query
 * @param {Array<object>} allProducts
 * @param {number} limit
 * @param {{ excludeIds?: string[] | Set<string>, categoryScope?: string }} options
 * @returns {{
 *   items: Array<object>,
 *   sourceStep: 'fuzzy' | 'tokens' | 'category' | 'popular',
 *   matchedCategory: string | null
 * }}
 */
export function getSimilarProductsWithMeta(
  query,
  allProducts,
  limit = 12,
  options = {}
) {
  const { excludeIds = [], categoryScope = 'All' } = options;
  const excluded = excludeIds instanceof Set ? excludeIds : new Set(excludeIds);

  // Exclude already-displayed products and prefer in-stock items unless none exist
  const available = allProducts.filter((p) => !excluded.has(p.id));
  const inStockPool = available.filter((p) => typeof p.stock !== 'number' || p.stock > 0);
  const pool = inStockPool.length > 0 ? inStockPool : available;

  if (pool.length === 0 || limit <= 0) {
    return { items: [], sourceStep: 'popular', matchedCategory: null };
  }

  const trimmedQuery = String(query || '').trim();
  const seenIds = new Set();
  const collected = [];

  const addCandidates = (candidates) => {
    for (const item of candidates) {
      if (collected.length >= limit) break;
      if (!seenIds.has(item.id)) {
        seenIds.add(item.id);
        collected.push(item);
      }
    }
  };

  // Step 1: Fuzzy-correct the query and collect matches with the corrected term
  let correctedQuery = null;
  let fuzzyMatches = [];
  if (trimmedQuery) {
    correctedQuery = getDidYouMeanQuery(trimmedQuery, pool);
    if (correctedQuery) {
      fuzzyMatches = pool
        .map((product) => ({
          product,
          score: calculateRelevanceScore(product, correctedQuery),
        }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((entry) => entry.product);

      addCandidates(fuzzyMatches);
    }
  }

  // Step 2: Split query into individual words and match ANY word (OR logic)
  const combinedTokens = Array.from(
    new Set([
      ...tokenize(trimmedQuery),
      ...(correctedQuery ? tokenize(correctedQuery) : []),
    ])
  ).filter((t) => t.length >= 2);

  let tokenMatches = [];
  if (combinedTokens.length > 0) {
    tokenMatches = pool
      .filter((product) => {
        const haystack = normalizeText(
          `${product.title} ${product.brand} ${product.category}`
        );
        return combinedTokens.some((token) => haystack.includes(token));
      })
      .map((product) => ({
        product,
        score: scoreCandidateSimilarity(product, combinedTokens, null, new Set()),
      }))
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.product);

    if (collected.length < limit) {
      addCandidates(tokenMatches);
    }
  }

  // Determine closest category & brands from Step 1/2 matches, falling back to full catalog
  // (important when <4 results already displayed the only direct match via excludeIds)
  let seedMatches = [...fuzzyMatches, ...tokenMatches];
  if (seedMatches.length === 0 && combinedTokens.length > 0) {
    seedMatches = allProducts.filter((product) => {
      const haystack = normalizeText(
        `${product.title} ${product.brand} ${product.category}`
      );
      return combinedTokens.some((token) => haystack.includes(token));
    });
  }

  let matchedCategory = null;

  if (seedMatches.length > 0) {
    const categoryTally = new Map();
    seedMatches.forEach((p, idx) => {
      // Weight earlier/stronger matches higher when picking the dominant category
      const weight = Math.max(1, seedMatches.length - idx);
      categoryTally.set(p.category, (categoryTally.get(p.category) || 0) + weight);
    });
    matchedCategory = Array.from(categoryTally.entries()).sort(
      (a, b) => b[1] - a[1]
    )[0][0];
  } else if (categoryScope && categoryScope !== 'All') {
    matchedCategory = categoryScope;
  }

  const targetBrands = new Set(seedMatches.map((p) => p.brand).filter(Boolean));

  // Step 3: Fill remaining slots from the identified category, ranked by similarity + rating
  let usedCategoryFill = false;
  if (collected.length < limit && matchedCategory) {
    const sameCategoryCandidates = pool
      .filter((p) => p.category === matchedCategory && !seenIds.has(p.id))
      .map((product) => ({
        product,
        score: scoreCandidateSimilarity(
          product,
          combinedTokens,
          matchedCategory,
          targetBrands
        ),
      }))
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.product);

    if (sameCategoryCandidates.length > 0) {
      usedCategoryFill = true;
      addCandidates(sameCategoryCandidates);
    }
  }

  // Determine which step drove the primary recommendations
  let sourceStep = 'popular';
  if (fuzzyMatches.length > 0) {
    sourceStep = 'fuzzy';
  } else if (tokenMatches.length > 0) {
    sourceStep = 'tokens';
  } else if (usedCategoryFill) {
    sourceStep = 'category';
  }

  // Step 4: If still empty (e.g. nonsense query like "zzzzx"), fall back to popular products
  if (collected.length === 0) {
    const popular = getPopularProducts(pool, limit);
    addCandidates(popular);
    sourceStep = 'popular';
    matchedCategory = null;
  }

  return {
    items: collected.slice(0, limit),
    sourceStep,
    matchedCategory,
  };
}

/**
 * Finds up to `limit` similar products for a query over the shared mock catalog.
 * Wrapper returning the ordered product array for clean API consumption.
 *
 * @param {string} query
 * @param {Array<object>} allProducts
 * @param {number} limit
 * @param {{ excludeIds?: string[] | Set<string>, categoryScope?: string }} options
 * @returns {Array<object>}
 */
export function getSimilarProducts(query, allProducts, limit = 12, options = {}) {
  return getSimilarProductsWithMeta(query, allProducts, limit, options).items;
}
