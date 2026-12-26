/**
 * Indian States/Union Territories, Pincode lookup API, and pre-seeded Indian addresses.
 */

export const INDIAN_STATES_AND_UTS = [
  // 28 States
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  // 8 Union Territories
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const DEFAULT_INDIAN_ADDRESSES = [
  {
    id: 'addr-in-001',
    fullName: 'Aarav Sharma',
    phone: '9849012345',
    pincode: '500081',
    flat: 'Flat 402, Sri Sai Residency, Plot 18',
    area: 'Madhapur, HITEC City Road',
    landmark: 'Near Cyber Towers',
    city: 'Hyderabad',
    state: 'Telangana',
    addressType: 'Home',
    isDefault: true,
  },
  {
    id: 'addr-in-002',
    fullName: 'Aarav Sharma',
    phone: '9880154321',
    pincode: '560038',
    flat: '3rd Floor, Indiranagar Tech Hub',
    area: '100 Feet Road, HAL 2nd Stage, Indiranagar',
    landmark: 'Opposite Metro Station',
    city: 'Bengaluru',
    state: 'Karnataka',
    addressType: 'Office',
    isDefault: false,
  },
];

export function validateIndianPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return 'Mobile number is required.';
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
  }
  return '';
}

export function validateIndianPincode(pincode) {
  const digits = String(pincode || '').replace(/\D/g, '');
  if (!digits) return '6-digit PIN code is required.';
  if (!/^[1-9][0-9]{5}$/.test(digits)) {
    return 'Enter a valid 6-digit Indian PIN code (cannot start with 0).';
  }
  return '';
}

export function matchIndianState(apiState) {
  if (!apiState) return '';
  const normalized = apiState.trim().toLowerCase();
  const exact = INDIAN_STATES_AND_UTS.find(
    (st) => st.toLowerCase() === normalized
  );
  if (exact) return exact;
  if (normalized.includes('delhi')) return 'Delhi';
  if (normalized.includes('jammu')) return 'Jammu and Kashmir';
  if (normalized.includes('dadra') || normalized.includes('daman')) {
    return 'Dadra and Nagar Haveli and Daman and Diu';
  }
  if (normalized.includes('andaman')) return 'Andaman and Nicobar Islands';
  if (normalized.includes('puducherry') || normalized.includes('pondicherry')) {
    return 'Puducherry';
  }
  return '';
}

export async function lookupIndianPincode(pincode, signal) {
  const clean = String(pincode || '').replace(/\D/g, '');
  if (!/^[1-9][0-9]{5}$/.test(clean)) {
    return { found: false, city: '', state: '', error: 'Invalid pincode' };
  }

  try {
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${clean}`,
      { signal }
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const record = Array.isArray(data) ? data[0] : null;
    if (
      record &&
      record.Status === 'Success' &&
      Array.isArray(record.PostOffice) &&
      record.PostOffice.length > 0
    ) {
      const office = record.PostOffice[0];
      const city = office.District || office.Block || office.Region || '';
      const state = matchIndianState(office.State) || office.State || '';
      return {
        found: true,
        city,
        state,
        areaHint: office.Name || '',
      };
    }
    return {
      found: false,
      city: '',
      state: '',
      error: 'PIN code not found. You can enter City and State manually.',
    };
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return { aborted: true };
    }
    return {
      found: false,
      city: '',
      state: '',
      error: 'Auto-lookup unavailable offline. Please enter City and State manually.',
    };
  }
}
