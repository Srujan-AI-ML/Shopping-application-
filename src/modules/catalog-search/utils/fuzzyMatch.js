/**
 * Fuzzy matching, typo correction ("Did you mean"), and Amazon-style autocomplete
 * suggestion builder (ordered: prefix -> substring -> fuzzy).
 */

const STOP_WORDS = new Set([
  'for',
  'and',
  'the',
  'with',
  'from',
  'inch',
  'your',
  'very',
  'into',
  'way',
  'all',
  'men',
  'mens',
]);

/**
 * Normalizes text for case-insensitive matching while preserving common product punctuation.
 * @param {string} value
 * @returns {string}
 */
export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s.&+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits text into clean alphanumeric search tokens.
 * @param {string} value
 * @returns {string[]}
 */
export function tokenize(value) {
  return normalizeText(value)
    .split(/\s+/)
    .map((t) => t.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ''))
    .filter((t) => t.length > 0);
}

/**
 * Computes Damerau-Levenshtein edit distance (supports adjacent character swaps like "labtop").
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function editDistance(a, b) {
  const s1 = a.toLowerCase();
  const s2 = b.toLowerCase();
  const len1 = s1.length;
  const len2 = s2.length;

  if (len1 === 0) return len2;
  if (len2 === 0) return len1;

  const dp = Array.from({ length: len1 + 1 }, () => new Array(len2 + 1).fill(0));
  for (let i = 0; i <= len1; i += 1) dp[i][0] = i;
  for (let j = 0; j <= len2; j += 1) dp[0][j] = j;

  for (let i = 1; i <= len1; i += 1) {
    for (let j = 1; j <= len2; j += 1) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      let best = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && s1[i - 1] === s2[j - 2] && s1[i - 2] === s2[j - 1]) {
        best = Math.min(best, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = best;
    }
  }

  return dp[len1][len2];
}

function maxAllowedDistance(length) {
  if (length <= 2) return 0;
  if (length <= 5) return 1;
  if (length <= 9) return 2;
  return 3;
}

/**
 * Extracts searchable vocabulary (brands, categories, titles, and significant keywords).
 * @param {Array<object>} products
 */
export function buildVocabulary(products) {
  const termMap = new Map();
  const wordMap = new Map();

  const registerTerm = (term, type, weight, category = '') => {
    const clean = term.trim();
    if (!clean) return;
    const key = `${clean.toLowerCase()}__${category.toLowerCase()}`;
    const existing = termMap.get(key);
    if (!existing || weight > existing.weight) {
      termMap.set(key, {
        term: clean,
        lower: clean.toLowerCase(),
        type,
        category,
        weight,
      });
    }
  };

  products.forEach((product) => {
    if (product.brand) registerTerm(product.brand, 'brand', 95, product.category);
    if (product.category) registerTerm(product.category, 'category', 85, '');
    if (product.title) registerTerm(product.title, 'title', 75, product.category);

    const titleTokens = String(product.title || '')
      .split(/\s+/)
      .map((w) => w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ''))
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w.toLowerCase()));

    titleTokens.forEach((word) => {
      const lower = word.toLowerCase();
      if (/^\d+$/.test(lower)) return;
      registerTerm(word, 'keyword', 80, product.category);
      const prev = wordMap.get(lower);
      if (!prev) {
        wordMap.set(lower, { word, category: product.category, weight: 1 });
      } else {
        prev.weight += 1;
      }
    });

    if (product.brand) {
      const brandLower = product.brand.toLowerCase();
      if (!wordMap.has(brandLower)) {
        wordMap.set(brandLower, { word: product.brand, category: product.category, weight: 3 });
      }
    }
  });

  return {
    terms: Array.from(termMap.values()),
    wordEntries: Array.from(wordMap.values()),
  };
}

function findClosestWord(token, wordEntries) {
  const lower = token.toLowerCase();
  const limit = maxAllowedDistance(lower.length);
  if (limit === 0) return null;

  let best = null;
  for (const entry of wordEntries) {
    const candidateLower = entry.word.toLowerCase();
    if (candidateLower === lower) return { word: entry.word, distance: 0 };
    if (Math.abs(candidateLower.length - lower.length) > limit) continue;

    const dist = editDistance(lower, candidateLower);
    if (dist <= limit) {
      // Favor matching initial letter so "labtop" prefers "laptop"
      const firstMatchBonus = candidateLower[0] === lower[0] ? -0.25 : 0;
      const score = dist + firstMatchBonus - Math.min(entry.weight * 0.02, 0.2);
      if (!best || score < best.score) {
        best = { word: entry.word, distance: dist, score };
      }
    }
  }

  return best ? { word: best.word, distance: best.distance } : null;
}

/**
 * Generates a corrected query when a user enters likely typos.
 * @param {string} query
 * @param {Array<object>} products
 * @returns {string | null}
 */
export function getDidYouMeanQuery(query, products) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return null;

  const { wordEntries } = buildVocabulary(products);
  let changed = false;

  const corrected = tokens.map((token) => {
    const exactExists = wordEntries.some((w) => w.word.toLowerCase() === token);
    if (exactExists) return token;
    const match = findClosestWord(token, wordEntries);
    if (match && match.distance > 0) {
      changed = true;
      return match.word.toLowerCase();
    }
    return token;
  });

  if (!changed) return null;
  const result = corrected.join(' ');
  return result.toLowerCase() === normalizeText(query) ? null : result;
}

/**
 * Splits a suggestion string into segments so the untyped portion renders bold (Amazon UX).
 * @param {string} label
 * @param {string} query
 * @returns {Array<{ text: string, bold: boolean }>}
 */
export function getSuggestionSegments(label, query) {
  const cleanLabel = String(label || '');
  const cleanQuery = String(query || '').trim();
  if (!cleanQuery) return [{ text: cleanLabel, bold: false }];

  const idx = cleanLabel.toLowerCase().indexOf(cleanQuery.toLowerCase());
  if (idx === -1) {
    // Fuzzy corrections bold the full suggested term
    return [{ text: cleanLabel, bold: true }];
  }

  const segments = [];
  if (idx > 0) segments.push({ text: cleanLabel.slice(0, idx), bold: true });
  segments.push({ text: cleanLabel.slice(idx, idx + cleanQuery.length), bold: false });
  if (idx + cleanQuery.length < cleanLabel.length) {
    segments.push({ text: cleanLabel.slice(idx + cleanQuery.length), bold: true });
  }
  return segments;
}

/**
 * Generates up to 10 autocomplete suggestions ordered strictly by:
 * 1) Prefix matches, 2) Substring matches, 3) Fuzzy matches.
 * Includes department-scoped items (e.g. "Sony in Electronics").
 *
 * @param {Array<object>} products
 * @param {string} query
 * @param {string} selectedCategory
 */
export function getAutocompleteSuggestions(products, query, selectedCategory = 'All') {
  const trimmed = String(query || '').trim();
  if (trimmed.length < 1) return [];

  const lowerQuery = trimmed.toLowerCase();
  const scopedProducts =
    selectedCategory && selectedCategory !== 'All'
      ? products.filter((p) => p.category === selectedCategory)
      : products;

  const { terms, wordEntries } = buildVocabulary(scopedProducts);

  const prefixMatches = [];
  const substringMatches = [];
  const fuzzyMatches = [];
  const seenKeys = new Set();

  const pushUnique = (bucket, item) => {
    const dedupeKey = `${item.query.toLowerCase()}__${item.categoryScope || 'All'}`;
    if (seenKeys.has(dedupeKey)) return;
    seenKeys.add(dedupeKey);
    bucket.push(item);
  };

  for (const entry of terms) {
    const idx = entry.lower.indexOf(lowerQuery);
    if (idx === 0) {
      pushUnique(prefixMatches, {
        id: `sug-prefix-${entry.lower}-${entry.category || 'all'}`,
        query: entry.term,
        displayText: entry.term,
        categoryScope: null,
        matchType: 'prefix',
        type: entry.type,
        weight: entry.weight + (entry.type === 'brand' ? 20 : 0),
        segments: getSuggestionSegments(entry.term, trimmed),
      });

      if (
        (!selectedCategory || selectedCategory === 'All') &&
        entry.category &&
        entry.type !== 'category' &&
        entry.type !== 'title'
      ) {
        pushUnique(prefixMatches, {
          id: `sug-scoped-prefix-${entry.lower}-${entry.category}`,
          query: entry.term,
          displayText: entry.term,
          categoryScope: entry.category,
          matchType: 'prefix',
          type: 'scoped',
          weight: entry.weight - 5,
          segments: getSuggestionSegments(entry.term, trimmed),
        });
      }
    } else if (idx > 0) {
      pushUnique(substringMatches, {
        id: `sug-sub-${entry.lower}-${entry.category || 'all'}`,
        query: entry.term,
        displayText: entry.term,
        categoryScope: null,
        matchType: 'substring',
        type: entry.type,
        weight: entry.weight,
        segments: getSuggestionSegments(entry.term, trimmed),
      });

      if (
        (!selectedCategory || selectedCategory === 'All') &&
        entry.category &&
        entry.type !== 'category' &&
        entry.type !== 'title'
      ) {
        pushUnique(substringMatches, {
          id: `sug-scoped-sub-${entry.lower}-${entry.category}`,
          query: entry.term,
          displayText: entry.term,
          categoryScope: entry.category,
          matchType: 'substring',
          type: 'scoped',
          weight: entry.weight - 8,
          segments: getSuggestionSegments(entry.term, trimmed),
        });
      }
    }
  }

  const corrected = getDidYouMeanQuery(trimmed, scopedProducts);
  if (corrected) {
    const matchingCat =
      scopedProducts.find((p) =>
        normalizeText(`${p.title} ${p.brand} ${p.category}`).includes(corrected.toLowerCase())
      )?.category || null;

    pushUnique(fuzzyMatches, {
      id: `sug-fuzzy-corrected-${corrected}`,
      query: corrected,
      displayText: corrected,
      categoryScope: null,
      matchType: 'fuzzy',
      type: 'fuzzy',
      weight: 100,
      segments: getSuggestionSegments(corrected, trimmed),
    });

    if ((!selectedCategory || selectedCategory === 'All') && matchingCat) {
      pushUnique(fuzzyMatches, {
        id: `sug-fuzzy-scoped-${corrected}-${matchingCat}`,
        query: corrected,
        displayText: corrected,
        categoryScope: matchingCat,
        matchType: 'fuzzy',
        type: 'scoped',
        weight: 90,
        segments: getSuggestionSegments(corrected, trimmed),
      });
    }
  }

  if (trimmed.length >= 3 && prefixMatches.length + substringMatches.length < 6) {
    const limit = maxAllowedDistance(lowerQuery.length);
    for (const entry of wordEntries) {
      const cand = entry.word.toLowerCase();
      if (cand.includes(lowerQuery) || Math.abs(cand.length - lowerQuery.length) > limit) {
        continue;
      }
      const dist = editDistance(lowerQuery, cand);
      if (dist > 0 && dist <= limit) {
        pushUnique(fuzzyMatches, {
          id: `sug-fuzzy-word-${cand}`,
          query: entry.word,
          displayText: entry.word,
          categoryScope: null,
          matchType: 'fuzzy',
          type: 'fuzzy',
          weight: 70 - dist * 15 + entry.weight,
          segments: getSuggestionSegments(entry.word, trimmed),
        });
      }
    }
  }

  const byWeight = (a, b) =>
    b.weight !== a.weight ? b.weight - a.weight : a.displayText.length - b.displayText.length;

  prefixMatches.sort(byWeight);
  substringMatches.sort(byWeight);
  fuzzyMatches.sort(byWeight);

  return [...prefixMatches, ...substringMatches, ...fuzzyMatches].slice(0, 10);
}
