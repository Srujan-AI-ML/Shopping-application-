import { products } from '../../../shared/mockData/products.js';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from './accountStorage.js';

export const ORDER_STEPS = [
  'Ordered',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export const ORDER_STATUS_TONES = {
  Ordered: 'default',
  Shipped: 'warning',
  'Out for Delivery': 'warning',
  Delivered: 'success',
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

function buildOrderItem(productId, quantity, selectedVariants) {
  const product = findProduct(productId);
  const unitPrice = product.discountPrice ?? product.price;
  return {
    product,
    quantity,
    selectedVariants: selectedVariants || getDefaultVariants(product),
    unitPrice,
    lineTotal: Number((unitPrice * quantity).toFixed(2)),
  };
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

  const calcTotals = (items, shipping = 0) => {
    const subtotal = Number(
      items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
    );
    const tax = Number((subtotal * 0.085).toFixed(2));
    const total = Number((subtotal + shipping + tax).toFixed(2));
    return { subtotal, shipping, tax, total };
  };

  return [
    {
      id: 'ORD-2026-8990',
      placedDate: 'Dec 16, 2026',
      deliveryEstimate: 'Estimated delivery: Dec 21, 2026',
      status: 'Ordered',
      carrier: 'ShopSphere Logistics',
      trackingNumber: 'Pending carrier scan',
      paymentMethod: 'Visa •••• 4242',
      shippingTo: 'Alex Morgan — 742 Evergreen Terrace, Apt 4B, Seattle, WA 98101',
      items: ord4Items,
      ...calcTotals(ord4Items, 0),
      stepDetails: {
        Ordered: 'Dec 16, 2026 • 10:15 AM — Order confirmed',
        Shipped: 'Pending warehouse dispatch',
        'Out for Delivery': 'Pending',
        Delivered: 'Pending',
      },
    },
    {
      id: 'ORD-2026-8955',
      placedDate: 'Dec 15, 2026',
      deliveryEstimate: 'Estimated delivery: Dec 18, 2026',
      status: 'Shipped',
      carrier: 'FedEx Priority',
      trackingNumber: 'FX-784920113490',
      paymentMethod: 'Visa •••• 4242',
      shippingTo: 'Alex Morgan — 742 Evergreen Terrace, Apt 4B, Seattle, WA 98101',
      items: ord3Items,
      ...calcTotals(ord3Items, 0),
      stepDetails: {
        Ordered: 'Dec 15, 2026 • 2:40 PM — Order confirmed',
        Shipped: 'Dec 16, 2026 • 6:10 AM — Departed Portland hub',
        'Out for Delivery': 'Pending local arrival',
        Delivered: 'Pending',
      },
    },
    {
      id: 'ORD-2026-8912',
      placedDate: 'Dec 14, 2026',
      deliveryEstimate: 'Arriving today by 8:00 PM',
      status: 'Out for Delivery',
      carrier: 'ShopSphere Express',
      trackingNumber: 'SSX-774920184',
      paymentMethod: 'Mastercard •••• 8819',
      shippingTo: 'Alex Morgan — 410 Terry Ave N, Suite 300, Seattle, WA 98109',
      items: ord2Items,
      ...calcTotals(ord2Items, 0),
      stepDetails: {
        Ordered: 'Dec 14, 2026 • 9:05 AM — Order confirmed',
        Shipped: 'Dec 15, 2026 • 1:30 AM — Shipped from Seattle fulfillment center',
        'Out for Delivery': 'Dec 16, 2026 • 7:45 AM — With courier in Seattle, WA',
        Delivered: 'Arriving today',
      },
    },
    {
      id: 'ORD-2026-8841',
      placedDate: 'Dec 04, 2026',
      deliveryEstimate: 'Delivered Dec 08, 2026',
      status: 'Delivered',
      carrier: 'UPS Ground',
      trackingNumber: '1Z999AA10123456784',
      paymentMethod: 'Visa •••• 4242',
      shippingTo: 'Alex Morgan — 742 Evergreen Terrace, Apt 4B, Seattle, WA 98101',
      items: ord1Items,
      ...calcTotals(ord1Items, 0),
      stepDetails: {
        Ordered: 'Dec 04, 2026 • 11:20 AM — Order confirmed',
        Shipped: 'Dec 05, 2026 • 4:05 PM — In transit via UPS Ground',
        'Out for Delivery': 'Dec 08, 2026 • 8:12 AM — Out for delivery in Seattle',
        Delivered: 'Dec 08, 2026 • 2:34 PM — Left at covered front porch',
      },
    },
    {
      id: 'ORD-2026-8703',
      placedDate: 'Nov 22, 2026',
      deliveryEstimate: 'Delivered Nov 26, 2026',
      status: 'Delivered',
      carrier: 'UPS Ground',
      trackingNumber: '1Z999AA10123451120',
      paymentMethod: 'Visa •••• 4242',
      shippingTo: 'Alex Morgan — 742 Evergreen Terrace, Apt 4B, Seattle, WA 98101',
      items: ord5Items,
      ...calcTotals(ord5Items, 0),
      stepDetails: {
        Ordered: 'Nov 22, 2026 • 5:18 PM — Order confirmed',
        Shipped: 'Nov 23, 2026 • 3:45 PM — Departed Tacoma facility',
        'Out for Delivery': 'Nov 26, 2026 • 7:55 AM — On delivery vehicle',
        Delivered: 'Nov 26, 2026 • 1:12 PM — Handed directly to resident',
      },
    },
  ];
}

export function getSampleOrdersForUser(user) {
  const recipient = user?.name || 'ShopSphere Member';
  return buildDemoOrders().map((order) => ({
    ...order,
    shippingTo: order.shippingTo.replace('Alex Morgan', recipient),
  }));
}

export function getInitialOrdersForUser(user) {
  if (!user) return [];
  if (user.id === DEMO_USER_ID || user.email === DEMO_USER_EMAIL) {
    return buildDemoOrders();
  }
  return [];
}
