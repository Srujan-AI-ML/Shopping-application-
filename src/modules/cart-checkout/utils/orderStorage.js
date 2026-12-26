/**
 * localStorage persistence for Indian addresses, Saved for Later items, and Orders.
 */

import { DEFAULT_INDIAN_ADDRESSES } from './indianStates.js';

export const ORDERS_STORAGE_KEY = 'amazon_clone_orders';
export const ADDRESSES_STORAGE_KEY = 'amazon_clone_addresses_v1';
export const SAVED_FOR_LATER_KEY = 'amazon_clone_saved_for_later_v1';

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadSavedAddresses() {
  const stored = readJson(ADDRESSES_STORAGE_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  writeJson(ADDRESSES_STORAGE_KEY, DEFAULT_INDIAN_ADDRESSES);
  return [...DEFAULT_INDIAN_ADDRESSES];
}

export function persistAddresses(addresses) {
  writeJson(ADDRESSES_STORAGE_KEY, addresses);
}

export function loadSavedForLater() {
  const stored = readJson(SAVED_FOR_LATER_KEY, []);
  return Array.isArray(stored) ? stored : [];
}

export function persistSavedForLater(items) {
  writeJson(SAVED_FOR_LATER_KEY, items);
}

export function loadPersistedOrders() {
  const stored = readJson(ORDERS_STORAGE_KEY, []);
  return Array.isArray(stored) ? stored : [];
}

export function saveConfirmedOrder(orderRecord) {
  const existing = loadPersistedOrders();
  const updated = [orderRecord, ...existing];
  writeJson(ORDERS_STORAGE_KEY, updated);
  return updated;
}
