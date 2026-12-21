export const STORAGE_KEYS = {
  CART: 'shopsphere_cc_v1_cart',
  SAVED: 'shopsphere_cc_v1_saved',
  ADDRESSES: 'shopsphere_cc_v1_addresses',
  SELECTED_ADDRESS_ID: 'shopsphere_cc_v1_selected_address_id',
  ORDER_GIFT: 'shopsphere_cc_v1_order_gift',
};

export function readStorage(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
