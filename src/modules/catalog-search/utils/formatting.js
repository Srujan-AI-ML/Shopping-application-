/**
 * Formatting and product field helper utilities for Norment Catalog & Search.
 * Uses only the real fields present in src/shared/mockData/products.js.
 */

import { tokenize } from './fuzzyMatch.js';

/**
 * Returns the active selling price (discountPrice when available, else price).
 * @param {object} product
 * @returns {number}
 */
export function getEffectivePrice(product) {
  if (typeof product.discountPrice === 'number' && product.discountPrice >= 0) {
    return product.discountPrice;
  }
  return Number(product.price || 0);
}

/**
 * Computes rounded percentage savings when discountPrice < price.
 * @param {object} product
 * @returns {number}
 */
export function getDiscountPercent(product) {
  const effective = getEffectivePrice(product);
  if (typeof product.price === 'number' && product.price > effective && product.price > 0) {
    return Math.round(((product.price - effective) / product.price) * 100);
  }
  return 0;
}

/**
 * Splits a numeric price into formatted whole dollars and 2-digit cents
 * for Amazon-style large-whole + superscript-decimal price display.
 * @param {number} amount
 * @returns {{ whole: string, cents: string }}
 */
export function splitPriceParts(amount) {
  const fixed = Number(amount || 0).toFixed(2);
  const [wholeRaw, cents] = fixed.split('.');
  return {
    whole: Number(wholeRaw).toLocaleString('en-US'),
    cents,
  };
}

/**
 * Formats review counts cleanly with locale grouping (e.g. 14,820).
 * @param {number} count
 * @returns {string}
 */
export function formatReviewCount(count) {
  return Number(count || 0).toLocaleString('en-US');
}

/**
 * Extracts sorted unique department categories from the product catalog.
 * @param {Array<object>} products
 * @returns {string[]}
 */
export function getCategoriesFromProducts(products) {
  const set = new Set();
  products.forEach((p) => {
    if (p.category) set.add(p.category);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

/**
 * Splits a product title into highlighted and non-highlighted segments
 * matching the active search tokens.
 * @param {string} title
 * @param {string} activeQuery
 * @returns {Array<{ text: string, highlight: boolean }>}
 */
export function getHighlightedTitleParts(title, activeQuery) {
  const tokens = tokenize(activeQuery).filter((t) => t.length >= 2);
  if (tokens.length === 0) {
    return [{ text: title, highlight: false }];
  }

  const escaped = tokens
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = String(title || '').split(regex);

  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      highlight: tokens.some((t) => part.toLowerCase() === t.toLowerCase()),
    }));
}
