/**
 * Payment validation utilities: Luhn check, card network detection, formatting,
 * masking, expiry/CVV checks, and Indian UPI ID validation.
 */

export const CARD_NETWORKS = {
  visa: { id: 'visa', name: 'Visa', cvvLength: 3, maxDigits: 16 },
  mastercard: { id: 'mastercard', name: 'Mastercard', cvvLength: 3, maxDigits: 16 },
  rupay: { id: 'rupay', name: 'RuPay', cvvLength: 3, maxDigits: 16 },
  amex: { id: 'amex', name: 'American Express', cvvLength: 4, maxDigits: 15 },
};

export function detectCardNetwork(rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (!digits) return null;

  // American Express: starts with 34 or 37
  if (/^3[47]/.test(digits)) {
    return CARD_NETWORKS.amex;
  }

  // RuPay: starts with 60, 65, 81, 82 (check before generic patterns)
  if (/^(60|65|81|82)/.test(digits)) {
    return CARD_NETWORKS.rupay;
  }

  // Mastercard: 51-55 or 2221-2720
  if (/^5[1-5]/.test(digits)) {
    return CARD_NETWORKS.mastercard;
  }
  if (digits.length >= 4) {
    const prefix4 = parseInt(digits.slice(0, 4), 10);
    if (prefix4 >= 2221 && prefix4 <= 2720) {
      return CARD_NETWORKS.mastercard;
    }
  } else if (/^2[2-7]?/.test(digits)) {
    if (digits.length >= 2) {
      const prefix2 = parseInt(digits.slice(0, 2), 10);
      if (prefix2 >= 22 && prefix2 <= 27) {
        return CARD_NETWORKS.mastercard;
      }
    }
  }

  // Visa: starts with 4
  if (/^4/.test(digits)) {
    return CARD_NETWORKS.visa;
  }

  return null;
}

export function formatCardNumber(rawNumber) {
  const network = detectCardNetwork(rawNumber);
  const maxDigits = network?.maxDigits || 16;
  const digits = String(rawNumber || '').replace(/\D/g, '').slice(0, maxDigits);

  if (network?.id === 'amex') {
    // 4-6-5 grouping for 15-digit Amex
    const p1 = digits.slice(0, 4);
    const p2 = digits.slice(4, 10);
    const p3 = digits.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(' ');
  }

  // 4-4-4-4 grouping
  const groups = [];
  for (let i = 0; i < digits.length; i += 4) {
    groups.push(digits.slice(i, i + 4));
  }
  return groups.join(' ');
}

export function passesLuhnCheck(rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = parseInt(digits.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function maskCardNumber(rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  const last4 = digits.slice(-4).padStart(4, 'X');
  return `XXXX XXXX XXXX ${last4}`;
}

export function formatExpiry(rawExpiry, prevValue = '') {
  const digits = String(rawExpiry || '').replace(/\D/g, '').slice(0, 4);
  if (digits.length === 0) return '';
  if (digits.length === 1 && Number(digits) > 1) {
    return `0${digits}/`;
  }
  if (digits.length === 2) {
    if (prevValue.endsWith('/') && rawExpiry.length < prevValue.length) {
      return digits;
    }
    return `${digits}/`;
  }
  if (digits.length > 2) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export function validateExpiry(expiry) {
  const match = /^(\d{2})\/(\d{2})$/.exec(String(expiry || '').trim());
  if (!match) {
    return 'Enter expiry in MM/YY format.';
  }
  const month = parseInt(match[1], 10);
  const year = 2000 + parseInt(match[2], 10);
  if (month < 1 || month > 12) {
    return 'Enter a valid month between 01 and 12.';
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'This card has expired. Use a card with a future expiry date.';
  }
  if (year > currentYear + 20) {
    return 'Expiry year appears invalid.';
  }
  return '';
}

export function validateCvv(cvv, network) {
  const digits = String(cvv || '').replace(/\D/g, '');
  const expectedLength = network?.cvvLength || 3;
  if (!digits) return 'Security code (CVV) is required.';
  if (digits.length !== expectedLength) {
    return expectedLength === 4
      ? 'American Express requires a 4-digit security code.'
      : 'Enter a valid 3-digit CVV.';
  }
  return '';
}

export const POPULAR_UPI_HANDLES = [
  'okaxis',
  'okhdfcbank',
  'oksbi',
  'okicici',
  'ybl',
  'ibl',
  'axl',
  'paytm',
  'upi',
  'apl',
  'sbi',
  'icici',
  'hdfcbank',
  'kotak',
  'axisbank',
];

export function validateUpiId(upiId) {
  const trimmed = String(upiId || '').trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, error: 'Please enter your UPI ID.' };
  }
  const match = /^([a-z0-9._-]{2,64})@([a-z0-9]{2,32})$/.exec(trimmed);
  if (!match) {
    return {
      valid: false,
      error: 'Enter a valid UPI ID (e.g., name@okaxis, mobile@ybl, user@paytm).',
    };
  }
  const handle = match[2];
  if (!POPULAR_UPI_HANDLES.includes(handle)) {
    return {
      valid: false,
      error: `Unrecognized UPI handle "@${handle}". Try @okaxis, @ybl, @paytm, @oksbi, or @okhdfcbank.`,
    };
  }
  const rawName = match[1].replace(/[._-]+/g, ' ').trim();
  const formattedName = rawName
    .split(/\s+/)
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
  return {
    valid: true,
    upiId: trimmed,
    holderName: formattedName || 'Verified UPI User',
  };
}

export const POPULAR_BANKS = [
  { id: 'hdfc', name: 'HDFC Bank', short: 'HDFC' },
  { id: 'sbi', name: 'State Bank of India', short: 'SBI' },
  { id: 'icici', name: 'ICICI Bank', short: 'ICICI' },
  { id: 'axis', name: 'Axis Bank', short: 'AXIS' },
  { id: 'kotak', name: 'Kotak Mahindra Bank', short: 'KOTAK' },
];

export const OTHER_BANKS = [
  'Axis Bank Corporate',
  'Bank of Baroda',
  'Canara Bank',
  'Federal Bank',
  'IDFC First Bank',
  'IndusInd Bank',
  'Punjab National Bank',
  'Union Bank of India',
  'Yes Bank',
];
