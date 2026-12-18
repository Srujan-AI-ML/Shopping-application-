const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POSTAL_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s-]{2,9}$/;

/**
 * Validates an email address string.
 * @param {string} email
 * @returns {string} Error message or empty string when valid.
 */
export function validateEmail(email) {
  const trimmed = (email || '').trim();
  if (!trimmed) {
    return 'Please enter your email address.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g., name@example.com).';
  }
  return '';
}

/**
 * Validates an optional or required phone number (7 to 15 digits).
 * @param {string} phone
 * @param {{ required?: boolean }} options
 * @returns {string} Error message or empty string when valid.
 */
export function validatePhone(phone, { required = false } = {}) {
  const trimmed = (phone || '').trim();
  if (!trimmed) {
    return required ? 'Please enter a phone number.' : '';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return 'Please enter a valid phone number (7–15 digits).';
  }
  if (!/^[+\d\s().-]+$/.test(trimmed)) {
    return 'Phone number may only contain digits, spaces, +, (), and hyphens.';
  }
  return '';
}

/**
 * Evaluates password rules for account registration.
 * @param {string} password
 */
export function getPasswordChecks(password = '') {
  return {
    minLength: password.length >= 8,
    hasLetter: /[A-Za-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecialOrUpper: /[A-Z]/.test(password) && /[^A-Za-z0-9]/.test(password),
  };
}

/**
 * Computes human-readable password strength metadata.
 * @param {string} password
 */
export function getPasswordStrength(password = '') {
  if (!password) {
    return { label: '', level: 0 };
  }
  const checks = getPasswordChecks(password);
  const corePassed = [checks.minLength, checks.hasLetter, checks.hasNumber].filter(Boolean).length;

  if (corePassed < 3) {
    return { label: 'Weak', level: 1 };
  }
  if (password.length >= 10 && checks.hasSpecialOrUpper) {
    return { label: 'Strong', level: 3 };
  }
  return { label: 'Fair', level: 2 };
}

/**
 * Validates Sign-In form values.
 * @param {{ email: string, password: string }} values
 */
export function validateSignIn(values) {
  const errors = {};
  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  const password = values.password || '';
  if (!password) {
    errors.password = 'Please enter your password.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

/**
 * Validates Create Account form values.
 * @param {{ fullName: string, email: string, phone?: string, password: string, confirmPassword: string }} values
 */
export function validateCreateAccount(values) {
  const errors = {};
  const name = (values.fullName || '').trim();
  if (!name) {
    errors.fullName = 'Please enter your full name.';
  } else if (name.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  const phoneError = validatePhone(values.phone, { required: false });
  if (phoneError) {
    errors.phone = phoneError;
  }

  const password = values.password || '';
  const checks = getPasswordChecks(password);
  if (!password) {
    errors.password = 'Please create a password.';
  } else if (!checks.minLength || !checks.hasLetter || !checks.hasNumber) {
    errors.password = 'Password must be at least 8 characters and include a letter and a number.';
  }

  const confirmPassword = values.confirmPassword || '';
  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

/**
 * Validates profile editor values.
 * @param {{ name: string, email: string, phone?: string }} values
 */
export function validateProfile(values) {
  const errors = {};
  const name = (values.name || '').trim();
  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  const phoneError = validatePhone(values.phone, { required: false });
  if (phoneError) {
    errors.phone = phoneError;
  }

  return errors;
}

/**
 * Validates saved address form values.
 * @param {Record<string, any>} values
 */
export function validateAddress(values) {
  const errors = {};

  if (!(values.fullName || '').trim() || (values.fullName || '').trim().length < 2) {
    errors.fullName = 'Recipient full name is required (min 2 characters).';
  }

  const phoneError = validatePhone(values.phone, { required: true });
  if (phoneError) {
    errors.phone = phoneError;
  }

  if (!(values.line1 || '').trim() || (values.line1 || '').trim().length < 4) {
    errors.line1 = 'Please enter a valid street address.';
  }

  if (!(values.city || '').trim()) {
    errors.city = 'City is required.';
  }

  if (!(values.state || '').trim()) {
    errors.state = 'State or province is required.';
  }

  const postalCode = (values.postalCode || '').trim();
  if (!postalCode) {
    errors.postalCode = 'Postal / ZIP code is required.';
  } else if (!POSTAL_REGEX.test(postalCode)) {
    errors.postalCode = 'Enter a valid postal / ZIP code (3–10 characters).';
  }

  if (!(values.country || '').trim()) {
    errors.country = 'Country is required.';
  }

  return errors;
}

/**
 * Derives a clean display name from an email local part when signing in with an ad-hoc email.
 * @param {string} email
 */
export function deriveNameFromEmail(email) {
  const localPart = (email || '').split('@')[0] || 'ShopSphere Member';
  const words = localPart
    .replace(/[._-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) {
    return 'ShopSphere Member';
  }

  return words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}


/**
 * Validates a 6-digit numeric OTP.
 * @param {string} otp
 */
export function validateOtp(otp = '') {
  const trimmed = (otp || '').trim();
  if (!trimmed) {
    return 'Please enter the 6-digit verification code.';
  }
  if (!/^\d{6}$/.test(trimmed)) {
    return 'Verification code must be exactly 6 digits.';
  }
  return '';
}

/**
 * Evaluates strong password criteria (8+ chars, upper, lower, number, special).
 * @param {string} password
 */
export function getStrongPasswordChecks(password = '') {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
}

/**
 * Validates Reset Password form values.
 * @param {{ newPassword: string, confirmPassword: string }} values
 */
export function validatePasswordReset(values) {
  const errors = {};
  const password = values.newPassword || '';
  const checks = getStrongPasswordChecks(password);

  if (!password) {
    errors.newPassword = 'Please enter a new password.';
  } else if (
    !checks.minLength ||
    !checks.hasUpper ||
    !checks.hasLower ||
    !checks.hasNumber ||
    !checks.hasSpecial
  ) {
    errors.newPassword =
      'Password must be at least 8 characters with uppercase, lowercase, number, and special character.';
  }

  const confirmPassword = values.confirmPassword || '';
  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}
