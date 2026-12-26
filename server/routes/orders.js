import express from 'express';
import { Order } from '../models/Order.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const PAYMENT_METHOD_MAP = {
  card: 'CARD',
  CARD: 'CARD',
  upi: 'UPI',
  UPI: 'UPI',
  netbanking: 'NETBANKING',
  NETBANKING: 'NETBANKING',
  cod: 'COD',
  COD: 'COD',
};

// POST /api/orders
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const orderId = String(body.orderId || '').trim();
    const userEmail = String(body.userEmail || req.userEmail || '').trim().toLowerCase();
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const shippingAddress = body.shippingAddress || {};
    const paymentMethod = PAYMENT_METHOD_MAP[body.paymentMethod];
    const paymentDetails = body.paymentDetails || {};
    const pricing = body.pricing || {};

    if (!orderId) {
      return res.status(400).json({ error: 'orderId is required.' });
    }
    if (!userEmail) {
      return res.status(400).json({ error: 'userEmail is required.' });
    }
    if (rawItems.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item.' });
    }
    if (!paymentMethod) {
      return res.status(400).json({ error: 'Valid paymentMethod is required.' });
    }

    const normalizedItems = rawItems.map((item) => ({
      productId: String(item.productId || item.product?.id || ''),
      title: String(item.title || item.product?.title || 'Product'),
      price: Number(item.price ?? item.unitPrice ?? item.product?.discountPrice ?? item.product?.price ?? 0),
      quantity: Math.max(1, Number(item.quantity || 1)),
      image: String(item.image || item.product?.images?.[0] || ''),
      variant: item.variant || item.selectedVariants || {},
    }));

    const order = await Order.create({
      orderId,
      userId: req.userId,
      userEmail,
      items: normalizedItems,
      shippingAddress: {
        fullName: String(shippingAddress.fullName || ''),
        mobile: String(shippingAddress.mobile || shippingAddress.phone || ''),
        pincode: String(shippingAddress.pincode || ''),
        flatBuilding: String(shippingAddress.flatBuilding || shippingAddress.flat || ''),
        areaStreet: String(shippingAddress.areaStreet || shippingAddress.area || ''),
        landmark: String(shippingAddress.landmark || ''),
        city: String(shippingAddress.city || ''),
        state: String(shippingAddress.state || ''),
        addressType: shippingAddress.addressType || 'Home',
      },
      paymentMethod,
      paymentDetails: {
        maskedCard: paymentDetails.maskedCard || null,
        cardNetwork: paymentDetails.cardNetwork || paymentDetails.networkName || null,
        upiId: paymentDetails.upiId || null,
        bankName: paymentDetails.bankName || null,
      },
      pricing: {
        subtotal: Number(pricing.subtotal ?? 0),
        delivery: Number(pricing.delivery ?? 0),
        gst: Number(pricing.gst ?? 0),
        discount: Number(pricing.discount ?? 0),
        total: Number(pricing.total ?? 0),
      },
      status: body.status || 'Ordered',
      estimatedDelivery: String(body.estimatedDelivery || ''),
    });

    return res.status(201).json({ order });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'An order with this orderId already exists.' });
    }
    return next(err);
  }
});

// GET /api/orders
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.userId }).sort({ createdAt: -1 }).lean();
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
});

export default router;
