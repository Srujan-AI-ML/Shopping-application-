import { products } from '../../../shared/mockData/products.js';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from './accountStorage.js';
import { getDefaultVariants } from './orderData.js';

const WISHLIST_STORE_KEY = 'shopsphere_ao_wishlists_v2';

export const PRIORITY_OPTIONS = ['Highest', 'High', 'Medium', 'Low', 'Lowest'];
export const PRIORITY_RANK = {
  Highest: 5,
  High: 4,
  Medium: 3,
  Low: 2,
  Lowest: 1,
};

export const LIST_PRESETS = ['Shopping', 'Electronics', 'Birthday', 'Gifts', 'Fashion'];
export const PRIVACY_OPTIONS = ['Private', 'Public', 'Shared'];
export const PERMISSION_OPTIONS = ['View Only', 'View & Edit'];

function nowIso() {
  return new Date().toISOString();
}

export function getProductById(productId) {
  return products.find((p) => p.id === productId) || null;
}

export function getUnitPrice(product) {
  if (!product) return 0;
  return typeof product.discountPrice === 'number'
    ? product.discountPrice
    : product.price;
}

export function createWishlistItem(product, overrides = {}) {
  const unitPrice = getUnitPrice(product);
  const timestamp = nowIso();
  return {
    productId: product.id,
    titleSnapshot: product.title,
    selectedVariants: overrides.selectedVariants || getDefaultVariants(product),
    savedPrice: unitPrice,
    observedPriceHistory: [{ date: timestamp, price: unitPrice }],
    priority: overrides.priority || 'Medium',
    desiredQty: Math.max(1, Number(overrides.desiredQty) || 1),
    purchasedQty: Math.max(0, Number(overrides.purchasedQty) || 0),
    purchased: Boolean(overrides.purchased),
    note: overrides.note || '',
    addedAt: overrides.addedAt || timestamp,
  };
}

function buildSeededLists() {
  const now = nowIso();
  const find = (id) => products.find((p) => p.id === id);
  const shoppingItems = ['prod-001', 'prod-003', 'prod-004', 'prod-008']
    .map((id, idx) => {
      const p = find(id);
      if (!p) return null;
      const item = createWishlistItem(p, {
        priority: idx === 0 ? 'Highest' : idx === 1 ? 'High' : 'Medium',
        note: idx === 0 ? 'Check noise-cancelling colour before ordering' : '',
        addedAt: new Date(Date.now() - idx * 86400000).toISOString(),
      });
      // Demonstrate an observed price reduction on prod-001 vs savedPrice when saved earlier
      if (id === 'prod-001') {
        item.savedPrice = p.price;
        item.observedPriceHistory = [
          { date: new Date(Date.now() - 5 * 86400000).toISOString(), price: p.price },
          { date: now, price: getUnitPrice(p) },
        ];
      }
      return item;
    })
    .filter(Boolean);

  const electronicsItems = ['prod-002', 'prod-012']
    .map((id) => {
      const p = find(id);
      return p ? createWishlistItem(p, { priority: 'High' }) : null;
    })
    .filter(Boolean);

  const birthdayItems = ['prod-014']
    .map((id) => {
      const p = find(id);
      return p
        ? createWishlistItem(p, {
            priority: 'High',
            note: 'Wrap with gift note!',
          })
        : null;
    })
    .filter(Boolean);

  return [
    {
      id: 'wl-shopping',
      name: 'Shopping',
      description: 'Everyday essentials and items saved for later.',
      isDefault: true,
      createdAt: now,
      updatedAt: now,
      privacy: 'Private',
      permission: 'View Only',
      isGiftList: false,
      recipientName: '',
      occasion: '',
      giftMessage: '',
      keepPurchasedItems: true,
      notifyPriceDrop: true,
      notifyBackInStock: true,
      items: shoppingItems,
    },
    {
      id: 'wl-electronics',
      name: 'Electronics',
      description: 'Tech upgrades, audio gear, and workstation accessories.',
      isDefault: false,
      createdAt: now,
      updatedAt: now,
      privacy: 'Private',
      permission: 'View Only',
      isGiftList: false,
      recipientName: '',
      occasion: '',
      giftMessage: '',
      keepPurchasedItems: true,
      notifyPriceDrop: true,
      notifyBackInStock: true,
      items: electronicsItems,
    },
    {
      id: 'wl-birthday',
      name: 'Birthday',
      description: 'Gift ideas for upcoming birthday celebration.',
      isDefault: false,
      createdAt: now,
      updatedAt: now,
      privacy: 'Shared',
      permission: 'View Only',
      isGiftList: true,
      recipientName: 'Sam Morgan',
      occasion: 'Birthday',
      giftMessage: 'Happy Birthday! Hope you love these picks.',
      keepPurchasedItems: true,
      notifyPriceDrop: true,
      notifyBackInStock: true,
      items: birthdayItems,
    },
  ];
}

function buildEmptyDefaultList() {
  const now = nowIso();
  return [
    {
      id: `wl-${Date.now()}`,
      name: 'Shopping',
      description: 'My default saved items list.',
      isDefault: true,
      createdAt: now,
      updatedAt: now,
      privacy: 'Private',
      permission: 'View Only',
      isGiftList: false,
      recipientName: '',
      occasion: '',
      giftMessage: '',
      keepPurchasedItems: true,
      notifyPriceDrop: true,
      notifyBackInStock: true,
      items: [],
    },
  ];
}

function sanitizeLists(rawLists) {
  if (!Array.isArray(rawLists) || rawLists.length === 0) {
    return null;
  }
  const cleaned = rawLists
    .filter((list) => list && typeof list === 'object' && list.id && list.name)
    .map((list) => ({
      id: String(list.id),
      name: String(list.name),
      description: String(list.description || ''),
      isDefault: Boolean(list.isDefault),
      createdAt: list.createdAt || nowIso(),
      updatedAt: list.updatedAt || nowIso(),
      privacy: PRIVACY_OPTIONS.includes(list.privacy) ? list.privacy : 'Private',
      permission: PERMISSION_OPTIONS.includes(list.permission)
        ? list.permission
        : 'View Only',
      isGiftList: Boolean(list.isGiftList),
      recipientName: String(list.recipientName || ''),
      occasion: String(list.occasion || ''),
      giftMessage: String(list.giftMessage || ''),
      keepPurchasedItems:
        list.keepPurchasedItems === undefined ? true : Boolean(list.keepPurchasedItems),
      notifyPriceDrop:
        list.notifyPriceDrop === undefined ? true : Boolean(list.notifyPriceDrop),
      notifyBackInStock:
        list.notifyBackInStock === undefined ? true : Boolean(list.notifyBackInStock),
      items: Array.isArray(list.items)
        ? list.items.filter((item) => item && item.productId)
        : [],
    }));

  if (cleaned.length === 0) return null;
  if (!cleaned.some((l) => l.isDefault)) {
    cleaned[0].isDefault = true;
  }
  return cleaned;
}

export function loadUserWishlists(user) {
  const userKey = user?.id || 'guest';
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const valid = sanitizeLists(parsed?.[userKey]);
    if (valid) {
      return valid;
    }
  } catch {
    // Fallback cleanly if localStorage is corrupted or unavailable.
  }

  const initial =
    user?.id === DEMO_USER_ID || user?.email === DEMO_USER_EMAIL
      ? buildSeededLists()
      : buildEmptyDefaultList();
  saveUserWishlists(userKey, initial);
  return initial;
}

export function saveUserWishlists(userIdOrKey, lists) {
  const key = userIdOrKey || 'guest';
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const store = parsed && typeof parsed === 'object' ? parsed : {};
    store[key] = lists;
    window.localStorage.setItem(WISHLIST_STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota or private-mode errors gracefully.
  }
}

export function formatShortDate(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatWishlistExportText(list) {
  const lines = [
    `ShopSphere Wishlist: ${list.name}`,
    list.description ? `Description: ${list.description}` : null,
    list.isGiftList && list.recipientName
      ? `Gift Recipient: ${list.recipientName}${list.occasion ? ` (${list.occasion})` : ''}`
      : null,
    '',
    ...list.items.map((item, idx) => {
      const product = getProductById(item.productId);
      const title = product?.title || item.titleSnapshot || item.productId;
      const price = product ? `$${getUnitPrice(product).toFixed(2)}` : 'Unavailable';
      return `${idx + 1}. ${title} — ${price} (Qty: ${item.desiredQty}, Priority: ${item.priority})`;
    }),
  ].filter((line) => line !== null);
  return lines.join('\n');
}
