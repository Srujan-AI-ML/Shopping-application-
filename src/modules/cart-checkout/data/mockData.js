import { products as sharedProducts } from '../../../shared/mockData/products.js';

const sonyHeadphones = sharedProducts.find((p) => p.id === 'prod-001');

export const FREE_DELIVERY_THRESHOLD = 50;
export const TAX_RATE = 0.08;

export const PROMO_CODES = {
  SAVE10: {
    code: 'SAVE10',
    type: 'percent',
    value: 10,
    label: '10% off items subtotal',
  },
  WELCOME15: {
    code: 'WELCOME15',
    type: 'percent',
    value: 15,
    label: '15% off welcome discount',
  },
  FREESHIP: {
    code: 'FREESHIP',
    type: 'shipping',
    value: 100,
    label: 'Free Standard or Express shipping',
  },
};

export const DELIVERY_OPTIONS = [
  {
    id: 'standard',
    label: 'Standard Delivery',
    price: 0,
    badge: 'FREE',
    businessDaysMin: 4,
    businessDaysMax: 6,
    description: 'Reliable ground shipping with tracking',
  },
  {
    id: 'express',
    label: 'Express Delivery',
    price: 9.99,
    badge: '$9.99',
    businessDaysMin: 2,
    businessDaysMax: 2,
    description: 'Priority air shipping for faster arrival',
  },
  {
    id: 'sameday',
    label: 'Same-Day Delivery',
    price: 14.99,
    badge: '$14.99',
    businessDaysMin: 0,
    businessDaysMax: 0,
    description: 'Order today and receive by 9:00 PM',
  },
];

function formatFutureDate(daysFromNow) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getDeliveryEstimateText(optionId) {
  const option =
    DELIVERY_OPTIONS.find((item) => item.id === optionId) || DELIVERY_OPTIONS[0];
  if (option.businessDaysMin === 0 && option.businessDaysMax === 0) {
    return `Today, ${formatFutureDate(0)} by 9:00 PM`;
  }
  if (option.businessDaysMin === option.businessDaysMax) {
    return `${formatFutureDate(option.businessDaysMin)} (2 business days)`;
  }
  return `${formatFutureDate(option.businessDaysMin)} – ${formatFutureDate(
    option.businessDaysMax
  )}`;
}

export const INITIAL_CART_ITEMS = [
  {
    id: sonyHeadphones?.id || 'prod-001',
    title:
      sonyHeadphones?.title ||
      'Sony WH-1000XM5 Wireless Industry Leading Noise Canceling Headphones',
    brand: sonyHeadphones?.brand || 'Sony',
    seller: 'Sony Official Store',
    price: sonyHeadphones?.discountPrice ?? 328.0,
    originalPrice: sonyHeadphones?.price ?? 399.99,
    image:
      sonyHeadphones?.images?.[0] ||
      'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=400&q=80',
    fallbackIcon: 'headphones',
    stockStatus: 'In Stock',
    stockCount: sonyHeadphones?.stock ?? 42,
    isPrime: true,
    deliveryEstimate: 'FREE delivery Tomorrow',
    selectedVariants: { Color: 'Black' },
    quantity: 1,
    selected: true,
    isGift: false,
  },
  {
    id: 'cc-prod-keyboard',
    title:
      'Keychron K2 Pro QMK/VIA Wireless Mechanical Keyboard, RGB Backlit, Hot-Swappable Tactile Brown Switch',
    brand: 'Keychron',
    seller: 'Keychron Direct',
    price: 109.99,
    originalPrice: 129.99,
    image:
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=400&q=80',
    fallbackIcon: 'keyboard',
    stockStatus: 'In Stock',
    stockCount: 19,
    isPrime: true,
    deliveryEstimate: 'FREE delivery in 2 days',
    selectedVariants: { Layout: '75%', Switch: 'Brown' },
    quantity: 1,
    selected: true,
    isGift: false,
  },
  {
    id: 'cc-prod-stand',
    title:
      'Rain Design mStand Ergonomic Aluminum Laptop Stand — Space Gray, Compatible with 10"–17" Laptops',
    brand: 'Rain Design',
    seller: 'DeskCraft Essentials',
    price: 49.95,
    originalPrice: 59.95,
    image:
      'https://images.unsplash.com/photo-1527443154391-507e9dc6c5cc?auto=format&fit=crop&w=400&q=80',
    fallbackIcon: 'stand',
    stockStatus: 'Only 5 left in stock - order soon.',
    stockCount: 5,
    isPrime: true,
    deliveryEstimate: 'FREE delivery in 2 days',
    selectedVariants: { Finish: 'Space Gray' },
    quantity: 1,
    selected: true,
    isGift: false,
  },
  {
    id: 'cc-prod-hub',
    title:
      'Anker 555 USB-C Hub (8-in-1) with 4K HDMI, 100W Power Delivery, 1Gbps Ethernet, SD/microSD Card Reader',
    brand: 'Anker',
    seller: 'AnkerDirect',
    price: 54.99,
    originalPrice: 69.99,
    image:
      'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=400&q=80',
    fallbackIcon: 'hub',
    stockStatus: 'In Stock',
    stockCount: 84,
    isPrime: true,
    deliveryEstimate: 'FREE delivery Tomorrow',
    selectedVariants: { Color: 'Gray' },
    quantity: 1,
    selected: true,
    isGift: false,
  },
];

export const INITIAL_SAVED_ITEMS = [];

export const INITIAL_ADDRESSES = [
  {
    id: 'addr-1',
    fullName: 'Alex Morgan',
    phone: '(415) 555-0192',
    street: '742 Evergreen Terrace, Apt 4B',
    city: 'San Francisco',
    state: 'CA',
    zip: '94107',
    label: 'Home',
    isDefault: true,
  },
  {
    id: 'addr-2',
    fullName: 'Alex Morgan',
    phone: '(415) 555-0148',
    street: '500 Howard Street, Suite 300',
    city: 'San Francisco',
    state: 'CA',
    zip: '94105',
    label: 'Office',
    isDefault: false,
  },
];

export function cloneInitialCart() {
  return INITIAL_CART_ITEMS.map((item) => ({
    ...item,
    selectedVariants: { ...item.selectedVariants },
  }));
}

export function cloneInitialAddresses() {
  return INITIAL_ADDRESSES.map((addr) => ({ ...addr }));
}
