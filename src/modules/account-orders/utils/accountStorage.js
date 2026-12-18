const USERS_KEY = 'shopsphere_ao_users_v1';
const PROFILES_KEY = 'shopsphere_ao_profiles_v1';
const ADDRESSES_KEY = 'shopsphere_ao_addresses_v1';
const LAST_EMAIL_KEY = 'shopsphere_ao_last_email_v1';

export const DEMO_USER_ID = 'user-001';
export const DEMO_USER_EMAIL = 'alex.morgan@example.com';

const DEFAULT_DEMO_PROFILE = {
  phone: '+1 (206) 555-0148',
  memberSince: 'March 2024',
  deliveryNote: 'Leave packages inside the front porch vestibule.',
  orderNotifications: true,
};

const DEFAULT_DEMO_ADDRESSES = [
  {
    id: 'addr-001',
    label: 'Home',
    fullName: 'Alex Morgan',
    phone: '+1 (206) 555-0148',
    line1: '742 Evergreen Terrace',
    line2: 'Apt 4B',
    city: 'Seattle',
    state: 'WA',
    postalCode: '98101',
    country: 'United States',
    instructions: 'Ring doorbell once; leave at covered porch.',
    isDefault: true,
  },
  {
    id: 'addr-002',
    label: 'Work',
    fullName: 'Alex Morgan',
    phone: '+1 (206) 555-0192',
    line1: '410 Terry Ave N',
    line2: 'Suite 300',
    city: 'Seattle',
    state: 'WA',
    postalCode: '98109',
    country: 'United States',
    instructions: 'Deliver to main reception desk (9 AM – 5 PM).',
    isDefault: false,
  },
];

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors cleanly.
  }
}

export function getRememberedEmail() {
  try {
    return window.localStorage.getItem(LAST_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export function setRememberedEmail(email) {
  try {
    if (email) {
      window.localStorage.setItem(LAST_EMAIL_KEY, email);
    } else {
      window.localStorage.removeItem(LAST_EMAIL_KEY);
    }
  } catch {
    // Ignore storage errors cleanly.
  }
}

export function getRegisteredUsers() {
  const users = readStorage(USERS_KEY, []);
  return Array.isArray(users) ? users : [];
}

export function findRegisteredUserByEmail(email) {
  const normalized = (email || '').trim().toLowerCase();
  return getRegisteredUsers().find(
    (entry) => (entry.email || '').trim().toLowerCase() === normalized
  );
}

export function registerUser({ fullName, email, phone = '', password }) {
  const users = getRegisteredUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const newUser = {
    id: `user-${Date.now()}`,
    name: fullName.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    password,
    memberSince: new Date().toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    }),
  };

  writeStorage(USERS_KEY, [...users, newUser]);

  saveUserProfile(newUser.id, {
    phone: newUser.phone,
    memberSince: newUser.memberSince,
    deliveryNote: '',
    orderNotifications: true,
  });

  // New accounts start with an empty address book ready for user entry.
  saveUserAddresses(newUser.id, []);

  return newUser;
}

export function updateRegisteredUser(userId, updates) {
  if (!userId) return;
  const users = getRegisteredUsers();
  const idx = users.findIndex((entry) => entry.id === userId);
  if (idx === -1) return;

  const updated = [...users];
  updated[idx] = {
    ...updated[idx],
    ...(updates.name !== undefined ? { name: updates.name } : {}),
    ...(updates.email !== undefined ? { email: updates.email } : {}),
    ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
  };
  writeStorage(USERS_KEY, updated);
}

export function getUserProfile(user) {
  if (!user?.id) {
    return {
      phone: '',
      memberSince: '2026',
      deliveryNote: '',
      orderNotifications: true,
    };
  }

  const profiles = readStorage(PROFILES_KEY, {});
  const existing = profiles[user.id];
  if (existing) {
    return existing;
  }

  if (user.id === DEMO_USER_ID || user.email === DEMO_USER_EMAIL) {
    return { ...DEFAULT_DEMO_PROFILE };
  }

  return {
    phone: user.phone || '',
    memberSince:
      user.memberSince ||
      new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    deliveryNote: '',
    orderNotifications: true,
  };
}

export function saveUserProfile(userId, profileData) {
  if (!userId) return;
  const profiles = readStorage(PROFILES_KEY, {});
  profiles[userId] = {
    ...(profiles[userId] || {}),
    ...profileData,
  };
  writeStorage(PROFILES_KEY, profiles);
}

export function getUserAddresses(user) {
  if (!user?.id) return [];
  const allAddresses = readStorage(ADDRESSES_KEY, {});
  if (Array.isArray(allAddresses[user.id])) {
    return allAddresses[user.id];
  }

  if (user.id === DEMO_USER_ID || user.email === DEMO_USER_EMAIL) {
    return DEFAULT_DEMO_ADDRESSES.map((addr) => ({ ...addr }));
  }

  return [];
}

export function saveUserAddresses(userId, addresses) {
  if (!userId) return;
  const allAddresses = readStorage(ADDRESSES_KEY, {});
  allAddresses[userId] = addresses;
  writeStorage(ADDRESSES_KEY, allAddresses);
}
