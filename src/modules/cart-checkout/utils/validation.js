export function validateAddressForm(values) {
  const errors = {};
  if (!values.fullName?.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter a full name.';
  }
  const digits = (values.phone || '').replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    errors.phone = 'Enter a valid phone number (7–15 digits).';
  }
  if (!values.street?.trim() || values.street.trim().length < 5) {
    errors.street = 'Please enter a complete street address.';
  }
  if (!values.city?.trim()) {
    errors.city = 'City is required.';
  }
  if (!values.state?.trim()) {
    errors.state = 'State / Province is required.';
  }
  const zip = (values.zip || '').trim();
  if (!/^[A-Za-z0-9\s-]{4,10}$/.test(zip)) {
    errors.zip = 'Enter a valid PIN / ZIP code.';
  }
  return errors;
}

export function formatCardNumber(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatCardExpiry(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function formatCardCvv(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 4);
}

export function validateCardPayment(card) {
  const errors = {};
  const digits = (card.number || '').replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) {
    errors.number = 'Enter a valid 13–19 digit card number.';
  }
  if (!card.name?.trim() || card.name.trim().length < 2) {
    errors.name = 'Enter the name printed on the card.';
  }
  const expiryMatch = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec((card.expiry || '').trim());
  if (!expiryMatch) {
    errors.expiry = 'Use MM/YY format.';
  } else {
    const expMonth = Number(expiryMatch[1]);
    const expYear = 2000 + Number(expiryMatch[2]);
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth() + 1;
    if (expYear < curYear || (expYear === curYear && expMonth < curMonth)) {
      errors.expiry = 'Card appears to be expired.';
    }
  }
  const cvv = (card.cvv || '').replace(/\D/g, '');
  if (cvv.length < 3 || cvv.length > 4) {
    errors.cvv = 'Enter a 3 or 4 digit CVV.';
  }
  return errors;
}

export function validateUpiId(upiId) {
  const value = String(upiId || '').trim();
  if (!value) {
    return 'Please enter your UPI ID (e.g., name@bank).';
  }
  if (!/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/.test(value)) {
    return 'Enter a valid UPI ID format like name@bank.';
  }
  return '';
}

export function maskCardNumber(number) {
  const digits = String(number || '').replace(/\D/g, '');
  const last4 = digits.slice(-4) || '0000';
  return `•••• ${last4}`;
}
