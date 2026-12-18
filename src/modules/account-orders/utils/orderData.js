import { products } from '../../../shared/mockData/products.js';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from './accountStorage.js';

const ORDERS_STORAGE_KEY = 'shopsphere_ao_orders_v2';
const REVIEWS_STORAGE_KEY = 'shopsphere_ao_reviews_v1';
const TICKETS_STORAGE_KEY = 'shopsphere_ao_tickets_v1';
const NOTIFS_STORAGE_KEY = 'shopsphere_ao_notifs_v1';

export const ORDER_STEPS = [
  'Order Placed',
  'Payment Confirmed',
  'Order Confirmed',
  'Processing',
  'Packed',
  'Ready for Shipment',
  'Shipped',
  'In Transit',
  'Reached Nearest Delivery Hub',
  'Out for Delivery',
  'Delivered',
];

export const ALL_TRACKING_STATUSES = [
  ...ORDER_STEPS,
  'Payment Pending',
  'Delivery Delayed',
  'Delivery Attempt Failed',
  'Cancelled',
];

export const RETURN_STATUSES = [
  'Return Requested',
  'Return Approved',
  'Pickup Scheduled',
  'Return Picked Up',
  'Product Verification',
  'Return Completed',
  'Replacement Initiated',
  'Replacement Shipped',
  'Replacement Delivered',
];

export const REFUND_STAGES = [
  'Refund Requested',
  'Refund Approved',
  'Refund Initiated',
  'Refund Processing',
  'Refund Completed',
  'Refund Failed',
];

export const ORDER_STATUS_TONES = {
  'Order Placed': 'default',
  'Payment Pending': 'warning',
  'Payment Confirmed': 'default',
  'Order Confirmed': 'default',
  Processing: 'default',
  Packed: 'default',
  'Ready for Shipment': 'default',
  Shipped: 'warning',
  'In Transit': 'warning',
  'Reached Nearest Delivery Hub': 'warning',
  'Out for Delivery': 'warning',
  Delivered: 'success',
  'Delivery Delayed': 'danger',
  'Delivery Attempt Failed': 'danger',
  Cancelled: 'danger',
};

function findProduct(id) {
  return products.find((p) => p.id === id) || products[0];
}

export function getDefaultVariants(product) {
  if (!Array.isArray(product?.variants)) return {};
  return product.variants.reduce((acc, variant) => {
    if (variant?.label && Array.isArray(variant.options) && variant.options.length > 0) {
      acc[variant.label] = variant.options[0];
    }
    return acc;
  }, {});
}

export function getSampleWishlistProducts() {
  const sampleIds = ['prod-001', 'prod-003', 'prod-004', 'prod-008'];
  return sampleIds.map((id) => findProduct(id)).filter(Boolean);
}

function buildOrderItem(productId, quantity, selectedVariants, overrides = {}) {
  const product = findProduct(productId);
  const unitPrice = product.discountPrice ?? product.price;
  return {
    itemId: `${productId}-${quantity}`,
    productId: product.id,
    product,
    quantity,
    selectedVariants: selectedVariants || getDefaultVariants(product),
    unitPrice,
    lineTotal: Number((unitPrice * quantity).toFixed(2)),
    status: overrides.status || 'Active',
    returnStatus: overrides.returnStatus || null,
    returnReason: overrides.returnReason || '',
    returnType: overrides.returnType || null,
    cancellationReason: overrides.cancellationReason || '',
  };
}

function calcTotals(items, deliveryCharges = 0, couponSavings = 0) {
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
  );
  const discount = Number(
    items
      .reduce((sum, item) => {
        const orig = item.product?.price || item.unitPrice;
        return sum + Math.max(0, orig - item.unitPrice) * item.quantity;
      }, 0)
      .toFixed(2)
  );
  const taxable = Math.max(0, subtotal - couponSavings);
  const tax = Number((taxable * 0.085).toFixed(2));
  const total = Number((taxable + deliveryCharges + tax).toFixed(2));
  return { subtotal, deliveryCharges, discount, couponSavings, tax, total };
}

function buildDemoOrders() {
  const ord1Items = [
    buildOrderItem('prod-001', 1, { Color: 'Black' }),
    buildOrderItem('prod-008', 2, { Color: 'Obsidian', Capacity: '32 oz' }),
  ];
  const ord2Items = [
    buildOrderItem('prod-002', 1, { Color: 'Midnight', Storage: '256GB' }),
  ];
  const ord3Items = [
    buildOrderItem('prod-004', 1, {
      Color: 'Agave Green',
      Edition: 'Without Lockscreen Ads',
    }),
    buildOrderItem('prod-014', 1, { Format: 'Hardcover' }),
  ];
  const ord4Items = [
    buildOrderItem('prod-003', 1, { Color: 'Graphite' }),
    buildOrderItem('prod-012', 1, { Color: 'Black' }),
  ];
  const ord5Items = [
    buildOrderItem('prod-006', 1, { Color: 'Matte Black' }),
    buildOrderItem('prod-015', 2, { Size: '19 oz' }),
  ];
  const ord6Items = [
    buildOrderItem('prod-010', 1, { Color: 'Graphite' }, { status: 'Cancelled', cancellationReason: 'Ordered by mistake' }),
  ];

  const homeAddr = '742 Evergreen Terrace, Apt 4B, Seattle, WA 98101, United States';
  const workAddr = '410 Terry Ave N, Suite 300, Seattle, WA 98109, United States';

  return [
    {
      id: 'ORD-2026-8990',
      placedDate: '2026-12-16T10:15:00Z',
      placedLabel: 'Dec 16, 2026',
      estimatedDelivery: 'Dec 21, 2026',
      actualDelivery: '',
      deliveryEstimate: 'Arriving Dec 21, 2026',
      status: 'Packed',
      recipientName: 'Alex Morgan',
      shippingAddress: homeAddr,
      billingAddress: homeAddr,
      paymentMethod: 'Visa •••• 4242',
      paymentStatus: 'Paid',
      deliveryInstructions: 'Ring doorbell once; leave at covered porch.',
      returnEligibleUntil: '2027-01-20',
      items: ord4Items,
      ...calcTotals(ord4Items, 0, 10),
      shipments: [
        {
          shipmentId: 'PKG-8990-A',
          label: 'Package 1 of 1',
          carrier: 'ShopSphere Logistics',
          trackingNumber: 'SSL-9920148810',
          packageDetails: '1.2 kg • Standard Box',
          deliveryOtpSupported: false,
          rescheduleSupported: true,
          scheduledWindow: 'Dec 21, 2026 (9:00 AM – 6:00 PM)',
          timeline: [
            { status: 'Order Placed', time: 'Dec 16, 2026 • 10:15 AM', location: 'Online Checkout' },
            { status: 'Payment Confirmed', time: 'Dec 16, 2026 • 10:16 AM', location: 'Payment Gateway' },
            { status: 'Order Confirmed', time: 'Dec 16, 2026 • 10:18 AM', location: 'Seattle Fulfillment' },
            { status: 'Processing', time: 'Dec 16, 2026 • 12:05 PM', location: 'Seattle Fulfillment' },
            { status: 'Packed', time: 'Dec 16, 2026 • 3:40 PM', location: 'Seattle Fulfillment' },
          ],
        },
      ],
      refunds: [],
    },
    {
      id: 'ORD-2026-8955',
      placedDate: '2026-12-15T14:40:00Z',
      placedLabel: 'Dec 15, 2026',
      estimatedDelivery: 'Dec 19, 2026',
      actualDelivery: '',
      deliveryEstimate: 'Arriving Dec 19, 2026',
      status: 'In Transit',
      recipientName: 'Alex Morgan',
      shippingAddress: homeAddr,
      billingAddress: homeAddr,
      paymentMethod: 'Visa •••• 4242',
      paymentStatus: 'Paid',
      deliveryInstructions: 'Leave inside front vestibule.',
      returnEligibleUntil: '2027-01-19',
      items: ord3Items,
      ...calcTotals(ord3Items, 0, 0),
      shipments: [
        {
          shipmentId: 'PKG-8955-A',
          label: 'Package 1 of 1',
          carrier: 'FedEx Priority',
          trackingNumber: 'FX-784920113490',
          packageDetails: '0.9 kg • Padded Mailer',
          deliveryOtpSupported: false,
          rescheduleSupported: true,
          scheduledWindow: 'Dec 19, 2026 (10:00 AM – 4:00 PM)',
          timeline: [
            { status: 'Order Placed', time: 'Dec 15, 2026 • 2:40 PM', location: 'Online' },
            { status: 'Payment Confirmed', time: 'Dec 15, 2026 • 2:41 PM', location: 'Payment Gateway' },
            { status: 'Order Confirmed', time: 'Dec 15, 2026 • 2:45 PM', location: 'Portland Hub' },
            { status: 'Processing', time: 'Dec 15, 2026 • 5:10 PM', location: 'Portland Hub' },
            { status: 'Packed', time: 'Dec 15, 2026 • 8:00 PM', location: 'Portland Hub' },
            { status: 'Ready for Shipment', time: 'Dec 16, 2026 • 4:20 AM', location: 'Portland Hub' },
            { status: 'Shipped', time: 'Dec 16, 2026 • 6:10 AM', location: 'Portland Hub' },
            { status: 'In Transit', time: 'Dec 17, 2026 • 11:30 AM', location: 'Tacoma Sort Facility' },
          ],
        },
      ],
      refunds: [],
    },
    {
      id: 'ORD-2026-8912',
      placedDate: '2026-12-14T09:05:00Z',
      placedLabel: 'Dec 14, 2026',
      estimatedDelivery: 'Dec 18, 2026',
      actualDelivery: '',
      deliveryEstimate: 'Out for delivery today by 8:00 PM',
      status: 'Out for Delivery',
      recipientName: 'Alex Morgan',
      shippingAddress: workAddr,
      billingAddress: homeAddr,
      paymentMethod: 'Mastercard •••• 8819',
      paymentStatus: 'Paid',
      deliveryInstructions: 'Deliver to main reception desk (9 AM – 5 PM).',
      returnEligibleUntil: '2027-01-18',
      items: ord2Items,
      ...calcTotals(ord2Items, 0, 25),
      shipments: [
        {
          shipmentId: 'PKG-8912-A',
          label: 'Package 1 of 1',
          carrier: 'ShopSphere Express',
          trackingNumber: 'SSX-774920184',
          packageDetails: '2.1 kg • High-Value Electronics Box',
          deliveryOtpSupported: true,
          rescheduleSupported: true,
          scheduledWindow: 'Today by 8:00 PM',
          timeline: [
            { status: 'Order Placed', time: 'Dec 14, 2026 • 9:05 AM', location: 'Online' },
            { status: 'Payment Confirmed', time: 'Dec 14, 2026 • 9:06 AM', location: 'Payment Gateway' },
            { status: 'Order Confirmed', time: 'Dec 14, 2026 • 9:10 AM', location: 'Seattle Fulfillment' },
            { status: 'Processing', time: 'Dec 14, 2026 • 11:00 AM', location: 'Seattle Fulfillment' },
            { status: 'Packed', time: 'Dec 14, 2026 • 4:20 PM', location: 'Seattle Fulfillment' },
            { status: 'Ready for Shipment', time: 'Dec 14, 2026 • 9:00 PM', location: 'Seattle Fulfillment' },
            { status: 'Shipped', time: 'Dec 15, 2026 • 1:30 AM', location: 'Seattle Fulfillment' },
            { status: 'In Transit', time: 'Dec 16, 2026 • 3:15 PM', location: 'Seattle Metro Hub' },
            { status: 'Reached Nearest Delivery Hub', time: 'Dec 18, 2026 • 5:40 AM', location: 'Downtown Seattle Station' },
            { status: 'Out for Delivery', time: 'Dec 18, 2026 • 7:45 AM', location: 'Seattle Courier Route 14' },
          ],
        },
      ],
      refunds: [],
    },
    {
      id: 'ORD-2026-8841',
      placedDate: '2026-12-04T11:20:00Z',
      placedLabel: 'Dec 04, 2026',
      estimatedDelivery: 'Dec 08, 2026',
      actualDelivery: 'Dec 08, 2026',
      deliveryEstimate: 'Delivered Dec 08, 2026',
      status: 'Delivered',
      recipientName: 'Alex Morgan',
      shippingAddress: homeAddr,
      billingAddress: homeAddr,
      paymentMethod: 'Visa •••• 4242',
      paymentStatus: 'Paid',
      deliveryInstructions: 'Leave at covered porch.',
      returnEligibleUntil: '2027-01-08',
      items: ord1Items,
      ...calcTotals(ord1Items, 0, 0),
      shipments: [
        {
          shipmentId: 'PKG-8841-A',
          label: 'Package 1 of 2 (Headphones)',
          carrier: 'UPS Ground',
          trackingNumber: '1Z999AA10123456784',
          packageDetails: '0.8 kg • Electronics Box',
          proofOfDelivery: 'Signed / Photo recorded at covered front porch (Dec 08, 2:34 PM).',
          deliveryOtpSupported: false,
          rescheduleSupported: false,
          timeline: [
            { status: 'Order Placed', time: 'Dec 04, 2026 • 11:20 AM', location: 'Online' },
            { status: 'Payment Confirmed', time: 'Dec 04, 2026 • 11:21 AM', location: 'Payment Gateway' },
            { status: 'Shipped', time: 'Dec 05, 2026 • 4:05 PM', location: 'Seattle Hub' },
            { status: 'Out for Delivery', time: 'Dec 08, 2026 • 8:12 AM', location: 'Seattle Courier' },
            { status: 'Delivered', time: 'Dec 08, 2026 • 2:34 PM', location: 'Front Porch' },
          ],
        },
        {
          shipmentId: 'PKG-8841-B',
          label: 'Package 2 of 2 (Hydro Flask x2)',
          carrier: 'UPS Ground',
          trackingNumber: '1Z999AA10123456799',
          packageDetails: '1.1 kg • Standard Parcel',
          proofOfDelivery: 'Left at front porch (Dec 08, 2:34 PM).',
          deliveryOtpSupported: false,
          rescheduleSupported: false,
          timeline: [
            { status: 'Order Placed', time: 'Dec 04, 2026 • 11:20 AM', location: 'Online' },
            { status: 'Shipped', time: 'Dec 05, 2026 • 4:10 PM', location: 'Seattle Hub' },
            { status: 'Delivered', time: 'Dec 08, 2026 • 2:34 PM', location: 'Front Porch' },
          ],
        },
      ],
      refunds: [],
    },
    {
      id: 'ORD-2026-8703',
      placedDate: '2026-11-22T17:18:00Z',
      placedLabel: 'Nov 22, 2026',
      estimatedDelivery: 'Nov 26, 2026',
      actualDelivery: 'Nov 26, 2026',
      deliveryEstimate: 'Delivered Nov 26, 2026',
      status: 'Delivered',
      recipientName: 'Alex Morgan',
      shippingAddress: homeAddr,
      billingAddress: homeAddr,
      paymentMethod: 'Visa •••• 4242',
      paymentStatus: 'Paid',
      deliveryInstructions: 'Hand directly to resident.',
      returnEligibleUntil: '2026-12-26',
      items: ord5Items,
      ...calcTotals(ord5Items, 0, 0),
      shipments: [
        {
          shipmentId: 'PKG-8703-A',
          label: 'Package 1 of 1',
          carrier: 'UPS Ground',
          trackingNumber: '1Z999AA10123451120',
          packageDetails: '4.5 kg • Appliance Box',
          proofOfDelivery: 'Handed to resident (Nov 26, 1:12 PM).',
          deliveryOtpSupported: false,
          rescheduleSupported: false,
          timeline: [
            { status: 'Order Placed', time: 'Nov 22, 2026 • 5:18 PM', location: 'Online' },
            { status: 'Shipped', time: 'Nov 23, 2026 • 3:45 PM', location: 'Tacoma Hub' },
            { status: 'Out for Delivery', time: 'Nov 26, 2026 • 7:55 AM', location: 'Seattle Courier' },
            { status: 'Delivered', time: 'Nov 26, 2026 • 1:12 PM', location: 'Delivered to Resident' },
          ],
        },
      ],
      refunds: [],
    },
    {
      id: 'ORD-2026-8620',
      placedDate: '2026-11-10T08:40:00Z',
      placedLabel: 'Nov 10, 2026',
      estimatedDelivery: 'Nov 14, 2026',
      actualDelivery: '',
      deliveryEstimate: 'Cancelled Nov 10, 2026',
      status: 'Cancelled',
      recipientName: 'Alex Morgan',
      shippingAddress: homeAddr,
      billingAddress: homeAddr,
      paymentMethod: 'Visa •••• 4242',
      paymentStatus: 'Refund Pending Backend Verification',
      deliveryInstructions: '',
      returnEligibleUntil: '',
      items: ord6Items,
      ...calcTotals(ord6Items, 0, 0),
      shipments: [
        {
          shipmentId: 'PKG-8620-A',
          label: 'Cancelled Shipment',
          carrier: 'ShopSphere Logistics',
          trackingNumber: 'N/A (Cancelled before dispatch)',
          packageDetails: '0.6 kg',
          deliveryOtpSupported: false,
          rescheduleSupported: false,
          timeline: [
            { status: 'Order Placed', time: 'Nov 10, 2026 • 8:40 AM', location: 'Online' },
            { status: 'Cancelled', time: 'Nov 10, 2026 • 9:05 AM', location: 'Customer Request' },
          ],
        },
      ],
      refunds: [
        {
          refundId: 'REF-8620-1',
          amount: 83.0,
          destination: 'Visa •••• 4242',
          requestDate: 'Nov 10, 2026',
          estimatedCompletion: '3–5 business days (requires backend gateway confirmation)',
          transactionRef: 'PENDING-GATEWAY',
          stage: 'Refund Requested',
          reason: 'Order cancelled before shipment',
        },
      ],
    },
  ];
}

function readUserStore(storageKey, userId, fallback) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && Array.isArray(parsed[userId])) {
      return parsed[userId];
    }
  } catch {
    // Ignore corrupted storage gracefully.
  }
  return fallback;
}

function writeUserStore(storageKey, userId, data) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : {};
    const store = parsed && typeof parsed === 'object' ? parsed : {};
    store[userId] = data;
    window.localStorage.setItem(storageKey, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors cleanly.
  }
}

export function getInitialOrdersForUser(user) {
  if (!user) return [];
  const stored = readUserStore(ORDERS_STORAGE_KEY, user.id, null);
  if (stored) {
    // Re-link live product references from products.js
    return stored.map((order) => ({
      ...order,
      items: (order.items || []).map((item) => ({
        ...item,
        product: findProduct(item.productId || item.product?.id),
      })),
    }));
  }

  if (user.id === DEMO_USER_ID || user.email === DEMO_USER_EMAIL) {
    const demo = buildDemoOrders();
    saveUserOrders(user.id, demo);
    return demo;
  }
  return [];
}

export function saveUserOrders(userId, orders) {
  if (!userId) return;
  writeUserStore(ORDERS_STORAGE_KEY, userId, orders);
}

export function getSampleOrdersForUser(user) {
  const recipient = user?.name || 'ShopSphere Member';
  return buildDemoOrders().map((order) => ({
    ...order,
    recipientName: recipient,
  }));
}

export function loadUserReviews(userId) {
  if (!userId) return [];
  return readUserStore(REVIEWS_STORAGE_KEY, userId, []);
}

export function saveUserReviews(userId, reviews) {
  if (!userId) return;
  writeUserStore(REVIEWS_STORAGE_KEY, userId, reviews);
}

export function loadUserTickets(userId) {
  if (!userId) return [];
  return readUserStore(TICKETS_STORAGE_KEY, userId, []);
}

export function saveUserTickets(userId, tickets) {
  if (!userId) return;
  writeUserStore(TICKETS_STORAGE_KEY, userId, tickets);
}

export function loadUserNotifications(userId) {
  if (!userId) return [];
  const existing = readUserStore(NOTIFS_STORAGE_KEY, userId, null);
  if (existing) return existing;
  if (userId === DEMO_USER_ID) {
    return [
      {
        id: 'notif-1',
        title: 'Out for Delivery',
        message: 'Order ORD-2026-8912 (Apple MacBook Air 13.6") is out for delivery today.',
        time: 'Today, 7:45 AM',
        read: false,
      },
      {
        id: 'notif-2',
        title: 'Order Packed',
        message: 'Order ORD-2026-8990 has been packed at Seattle Fulfillment.',
        time: 'Dec 16, 3:40 PM',
        read: true,
      },
    ];
  }
  return [];
}

export function saveUserNotifications(userId, notifs) {
  if (!userId) return;
  writeUserStore(NOTIFS_STORAGE_KEY, userId, notifs);
}
