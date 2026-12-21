import {
  DELIVERY_OPTIONS,
  FREE_DELIVERY_THRESHOLD,
  PROMO_CODES,
  TAX_RATE,
} from '../data/mockData.js';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function toCents(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100);
}

export function fromCents(cents) {
  return Number((cents / 100).toFixed(2));
}

export function formatCurrency(amount) {
  return currencyFormatter.format(fromCents(toCents(amount)));
}

export function formatCurrencyFromCents(cents) {
  return currencyFormatter.format(fromCents(cents));
}

export function getSelectedItems(cartItems) {
  return cartItems.filter((item) => item.selected !== false);
}

export function getItemCount(items) {
  return items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

export function calculateSubtotalCents(items) {
  return items.reduce((sum, item) => {
    const unitCents = toCents(item.price);
    const qty = Math.max(0, Math.floor(Number(item.quantity) || 0));
    return sum + unitCents * qty;
  }, 0);
}

export function getFreeShippingProgress(subtotalCents) {
  const thresholdCents = toCents(FREE_DELIVERY_THRESHOLD);
  const remainingCents = Math.max(0, thresholdCents - subtotalCents);
  const percent = Math.min(100, Math.round((subtotalCents / thresholdCents) * 100));
  return {
    thresholdCents,
    remainingCents,
    percent,
    qualifies: subtotalCents >= thresholdCents && subtotalCents > 0,
  };
}

export function resolvePromoCode(rawCode) {
  const normalized = String(rawCode || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, promo: null, error: 'Please enter a promo or gift card code.' };
  }
  const match = PROMO_CODES[normalized];
  if (!match) {
    return {
      valid: false,
      promo: null,
      error: `"${normalized}" is not a valid code. Try SAVE10 for 10% off.`,
    };
  }
  return { valid: true, promo: match, error: '' };
}

export function calculateOrderTotals({
  items,
  deliveryOptionId = 'standard',
  appliedPromo = null,
}) {
  const selectedItems = getSelectedItems(items);
  const itemCount = getItemCount(selectedItems);
  const subtotalCents = calculateSubtotalCents(selectedItems);

  const deliveryOption =
    DELIVERY_OPTIONS.find((opt) => opt.id === deliveryOptionId) || DELIVERY_OPTIONS[0];
  let shippingCents = itemCount > 0 ? toCents(deliveryOption.price) : 0;

  let discountCents = 0;
  let shippingDiscountCents = 0;

  if (appliedPromo && itemCount > 0) {
    if (appliedPromo.type === 'percent') {
      discountCents = Math.round((subtotalCents * appliedPromo.value) / 100);
    } else if (appliedPromo.type === 'shipping' && deliveryOption.id !== 'sameday') {
      shippingDiscountCents = shippingCents;
      shippingCents = 0;
    }
  }

  const discountedSubtotalCents = Math.max(0, subtotalCents - discountCents);
  const preTaxTotalCents = discountedSubtotalCents + shippingCents;
  const taxCents = Math.round(discountedSubtotalCents * TAX_RATE);
  const orderTotalCents = preTaxTotalCents + taxCents;

  return {
    itemCount,
    subtotalCents,
    shippingCents,
    shippingDiscountCents,
    discountCents,
    preTaxTotalCents,
    taxCents,
    orderTotalCents,
    subtotal: fromCents(subtotalCents),
    shipping: fromCents(shippingCents),
    discount: fromCents(discountCents),
    preTaxTotal: fromCents(preTaxTotalCents),
    tax: fromCents(taxCents),
    orderTotal: fromCents(orderTotalCents),
    deliveryOption,
  };
}

export function generateOrderId() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `AMZ-${num}`;
}

export function getVariantKey(selectedVariants = {}) {
  return Object.entries(selectedVariants)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}:${value}`)
    .join('|');
}
