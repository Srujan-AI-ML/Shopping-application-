/**
 * Currency, date, order ID, and totals formatting utilities (Indian Rupee / en-IN).
 */

export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_FEE = 40;
export const EXPRESS_DELIVERY_FEE = 99;
export const COD_MAX_LIMIT = 50000;

export const PROMO_CODES = {
  SAVE10: {
    code: 'SAVE10',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    label: '10% off on your order',
  },
  FLAT200: {
    code: 'FLAT200',
    type: 'flat',
    value: 200,
    minSubtotal: 250,
    label: 'Flat ₹200 off on orders ₹250+',
  },
};

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0.00';
  return inrFormatter.format(num);
}

export function validatePromoCode(rawCode, subtotal) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return { valid: false, error: 'Please enter a promo or coupon code.' };
  }

  const promo = PROMO_CODES[code];
  if (!promo) {
    return {
      valid: false,
      error: `The promotional code "${code}" is invalid or expired. Try SAVE10 or FLAT200.`,
    };
  }

  if (subtotal < promo.minSubtotal) {
    return {
      valid: false,
      error: `Code ${code} requires a minimum cart subtotal of ${formatINR(promo.minSubtotal)}.`,
    };
  }

  return { valid: true, promo };
}

export function calculateOrderTotals({
  subtotal = 0,
  promoCode = '',
  deliverySpeed = 'standard',
}) {
  const cleanSubtotal = Math.max(0, Number(subtotal) || 0);
  let discount = 0;
  let appliedPromo = null;

  if (promoCode) {
    const check = validatePromoCode(promoCode, cleanSubtotal);
    if (check.valid) {
      appliedPromo = check.promo;
      if (check.promo.type === 'percent') {
        discount = Number(((cleanSubtotal * check.promo.value) / 100).toFixed(2));
      } else {
        discount = Math.min(cleanSubtotal, check.promo.value);
      }
    }
  }

  const discountedSubtotal = Math.max(0, Number((cleanSubtotal - discount).toFixed(2)));

  let deliveryFee = 0;
  if (cleanSubtotal > 0) {
    if (deliverySpeed === 'express') {
      deliveryFee = EXPRESS_DELIVERY_FEE;
    } else {
      deliveryFee = cleanSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
    }
  }

  // 18% GST included cleanly in retail prices (CGST 9% + SGST 9%)
  const estimatedGst = Number(((discountedSubtotal * 18) / 118).toFixed(2));
  const taxableValue = Number((discountedSubtotal - estimatedGst).toFixed(2));
  const total = Number((discountedSubtotal + deliveryFee).toFixed(2));

  const amountToFreeDelivery = Math.max(
    0,
    Number((FREE_DELIVERY_THRESHOLD - cleanSubtotal).toFixed(2))
  );
  const freeDeliveryProgress = Math.min(
    100,
    Math.round((cleanSubtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );

  return {
    subtotal: Number(cleanSubtotal.toFixed(2)),
    discount,
    appliedPromo,
    deliveryFee,
    taxableValue,
    estimatedGst,
    cgst: Number((estimatedGst / 2).toFixed(2)),
    sgst: Number((estimatedGst / 2).toFixed(2)),
    total,
    amountToFreeDelivery,
    freeDeliveryProgress,
    qualifiesForFreeDelivery: cleanSubtotal >= FREE_DELIVERY_THRESHOLD,
  };
}

export function generateOrderId() {
  const part1 = String(Math.floor(100 + Math.random() * 900));
  const part2 = String(Math.floor(1000000 + Math.random() * 9000000));
  const part3 = String(Math.floor(1000000 + Math.random() * 9000000));
  return `OD${part1}-${part2}-${part3}`;
}

export function generateTransactionRef() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 10; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `TXN-IN-${suffix}`;
}

export function getEstimatedDeliveryDate(deliverySpeed = 'standard') {
  const days = deliverySpeed === 'express' ? 1 : 4;
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatOrderDateTime(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
