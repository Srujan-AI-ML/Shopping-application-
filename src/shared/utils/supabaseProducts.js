import { products as fallbackMockProducts } from '../mockData/products.js';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();
const PRODUCTS_TABLE = 'products';
const SELECT_COLUMNS =
  'asin,title,img_url,product_url,stars,reviews,price,list_price,category_id,is_best_seller,bought_in_last_month,category_name';

const GENERIC_BRAND_TOKENS = new Set([
  'mens',
  "men's",
  'men',
  'womens',
  "women's",
  'women',
  'boys',
  "boy's",
  'girls',
  "girl's",
  'kids',
  'unisex',
  'new',
  'newest',
  'original',
  'generic',
  'pack',
  'set',
  'pair',
  'pcs',
  'the',
  'for',
  'with',
  'mini',
  'pro',
  'max',
  'ultra',
  'smart',
  'portable',
  'wireless',
  'bluetooth',
  'digital',
  'heavy',
  'duty',
]);

let cachedProducts = null;
let inflightPromise = null;

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function extractBrandFromTitle(title = '') {
  const cleaned = String(title || '').trim();
  if (!cleaned) return 'Norment';

  const pipeParts = cleaned.split('|').map((p) => p.trim()).filter(Boolean);
  if (pipeParts.length > 1) {
    const trailing = pipeParts[pipeParts.length - 1].split(/\s+/)[0];
    if (trailing && /^[A-Za-z][A-Za-z0-9&'.-]{1,20}$/.test(trailing)) {
      const lower = trailing.toLowerCase();
      if (!GENERIC_BRAND_TOKENS.has(lower)) {
        return trailing;
      }
    }
  }

  const tokens = cleaned
    .replace(/[(),[\]/]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (const token of tokens.slice(0, 5)) {
    const plain = token.replace(/[^A-Za-z0-9&'.-]/g, '');
    if (
      plain.length >= 2 &&
      /[A-Za-z]/.test(plain) &&
      !/^\d+$/.test(plain) &&
      !GENERIC_BRAND_TOKENS.has(plain.toLowerCase())
    ) {
      return plain;
    }
  }

  return 'Norment';
}

function deriveStock(row, id) {
  if (typeof row.stock === 'number' && Number.isFinite(row.stock)) {
    return Math.max(0, Math.floor(row.stock));
  }
  const h = hashCode(String(id || 'norment'));
  // Mostly healthy stock (21-75), with ~20% showing low-stock urgency (6-18)
  if (h % 5 === 0) {
    return 6 + (h % 13);
  }
  return 22 + (h % 54);
}

function buildDescription(row, title, category) {
  if (row.description && String(row.description).trim()) {
    return String(row.description).trim();
  }
  const parts = [`${title} in ${category}.`];
  const bought = Number(row.bought_in_last_month) || 0;
  if (row.is_best_seller) {
    parts.push('Recognized as a customer Best Seller on Norment.');
  }
  if (bought > 0) {
    parts.push(`${bought.toLocaleString('en-IN')}+ bought in the past month.`);
  }
  parts.push('Ships across India with verified quality assurance and easy returns.');
  return parts.join(' ');
}

/**
 * Normalizes a raw Supabase `products` row (or fallback item) into the unified
 * Norment product schema consumed by all modules.
 */
export function normalizeSupabaseProduct(row = {}) {
  const id = String(row.asin || row.id || '').trim();
  const title = String(row.title || 'Norment Product').trim();
  const category = String(row.category_name || row.category || 'General').trim();

  const rawSellingPrice = Number(row.price);
  const rawListPrice = Number(row.list_price);
  const sellingPrice =
    Number.isFinite(rawSellingPrice) && rawSellingPrice > 0 ? rawSellingPrice : 0;

  let price = sellingPrice;
  let discountPrice = null;

  if (Number.isFinite(rawListPrice) && rawListPrice > sellingPrice && sellingPrice > 0) {
    price = rawListPrice;
    discountPrice = sellingPrice;
  } else if (
    typeof row.discountPrice === 'number' &&
    row.discountPrice > 0 &&
    row.discountPrice < sellingPrice
  ) {
    price = sellingPrice;
    discountPrice = row.discountPrice;
  }

  const imageUrl = String(row.img_url || '').trim();
  const images = imageUrl
    ? [imageUrl]
    : Array.isArray(row.images)
      ? row.images.filter(Boolean)
      : [];

  const brand = row.brand
    ? String(row.brand).trim()
    : extractBrandFromTitle(title);

  const rating = Math.max(0, Math.min(5, Number(row.stars ?? row.rating) || 0));
  const reviewCount = Math.max(0, Number(row.reviews ?? row.reviewCount) || 0);
  const isBestSeller = Boolean(row.is_best_seller ?? row.isBestSeller);
  const boughtInLastMonth = Math.max(0, Number(row.bought_in_last_month) || 0);
  const stock = deriveStock(row, id);
  const variants = Array.isArray(row.variants) ? row.variants : [];

  const hasDiscount = typeof discountPrice === 'number' && discountPrice < price;

  return {
    id,
    asin: id,
    title,
    price,
    discountPrice,
    category,
    categoryId: row.category_id ?? null,
    brand,
    rating,
    reviewCount,
    images,
    variants,
    stock,
    description: buildDescription(row, title, category),
    isBestSeller,
    boughtInLastMonth,
    dealLabel: hasDiscount
      ? isBestSeller
        ? 'Deal of the Day'
        : 'Limited time deal'
      : null,
    tag: isBestSeller
      ? 'Best Seller'
      : boughtInLastMonth >= 50
        ? 'Popular'
        : 'Featured',
    productUrl: row.product_url ? String(row.product_url).trim() : '',
  };
}

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

/**
 * Fetches the live product catalog from Supabase and caches it in memory.
 */
export async function fetchSupabaseProducts({ forceRefresh = false } = {}) {
  if (!forceRefresh && Array.isArray(cachedProducts) && cachedProducts.length > 0) {
    return { products: cachedProducts, source: 'supabase' };
  }

  if (!isSupabaseConfigured()) {
    const normalizedFallback = fallbackMockProducts.map(normalizeSupabaseProduct);
    return { products: normalizedFallback, source: 'fallback' };
  }

  if (!forceRefresh && inflightPromise) {
    return inflightPromise;
  }

  inflightPromise = (async () => {
    try {
      const endpoint = `${SUPABASE_URL}/rest/v1/${PRODUCTS_TABLE}?select=${SELECT_COLUMNS}&limit=1000`;
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          apikey: SUPABASE_KEY,
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Supabase products request failed (${response.status})`);
      }

      const rows = await response.json();
      if (!Array.isArray(rows) || rows.length === 0) {
        throw new Error('Supabase returned an empty product catalog.');
      }

      const normalized = rows
        .map(normalizeSupabaseProduct)
        .filter((item) => item.id && item.title && item.price > 0);

      cachedProducts = normalized;
      return { products: normalized, source: 'supabase' };
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}

/**
 * Looks up a single product by ASIN / ID from cache or live Supabase.
 */
export async function fetchSupabaseProductById(productId) {
  const targetId = String(productId || '').trim();
  if (!targetId) return null;

  if (Array.isArray(cachedProducts)) {
    const hit = cachedProducts.find((p) => p.id === targetId || p.asin === targetId);
    if (hit) return hit;
  }

  if (!isSupabaseConfigured()) {
    const mockHit = fallbackMockProducts.find((p) => p.id === targetId);
    return mockHit ? normalizeSupabaseProduct(mockHit) : null;
  }

  const endpoint = `${SUPABASE_URL}/rest/v1/${PRODUCTS_TABLE}?select=${SELECT_COLUMNS}&asin=eq.${encodeURIComponent(targetId)}&limit=1`;
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      apikey: SUPABASE_KEY,
      Accept: 'application/json',
    },
  });

  if (!response.ok) return null;
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length === 0) return null;
  return normalizeSupabaseProduct(rows[0]);
}

export function getCachedSupabaseProducts() {
  return cachedProducts || [];
}
