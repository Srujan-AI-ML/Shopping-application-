import express from 'express';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const ALLOWED_NETWORKS = ['Visa', 'Mastercard', 'RuPay', 'Amex'];

function parseAddressPayload(body = {}) {
  return {
    fullName: String(body.fullName || '').trim(),
    mobile: String(body.mobile || body.phone || '').replace(/\D/g, ''),
    pincode: String(body.pincode || '').replace(/\D/g, ''),
    flatBuilding: String(body.flatBuilding || body.flat || '').trim(),
    areaStreet: String(body.areaStreet || body.area || '').trim(),
    landmark: String(body.landmark || '').trim(),
    city: String(body.city || '').trim(),
    state: String(body.state || '').trim(),
    addressType: body.addressType === 'Office' ? 'Office' : 'Home',
    isDefault: Boolean(body.isDefault),
  };
}

function validateAddressPayload(addr) {
  if (!addr.fullName) return 'Full name is required.';
  if (!/^[6-9]\d{9}$/.test(addr.mobile)) {
    return 'Valid 10-digit Indian mobile number starting with 6–9 is required.';
  }
  if (!/^[1-9][0-9]{5}$/.test(addr.pincode)) {
    return 'Valid 6-digit Indian PIN code is required.';
  }
  if (!addr.flatBuilding) return 'Flat / House no. / Building is required.';
  if (!addr.areaStreet) return 'Area / Street / Sector is required.';
  if (!addr.city) return 'Town / City is required.';
  if (!addr.state) return 'State is required.';
  return '';
}

// GET /api/user/profile
router.get('/profile', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ user: user.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
});

// POST /api/user/addresses
router.post('/addresses', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const addr = parseAddressPayload(req.body);
    const errorMsg = validateAddressPayload(addr);
    if (errorMsg) return res.status(400).json({ error: errorMsg });

    if (addr.isDefault || user.addresses.length === 0) {
      addr.isDefault = true;
      user.addresses.forEach((existing) => {
        existing.isDefault = false;
      });
    }

    user.addresses.unshift(addr);
    await user.save();

    const safe = user.toSafeJSON();
    return res.status(201).json({
      address: safe.addresses[0],
      addresses: safe.addresses,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/user/addresses/:id
router.put('/addresses/:id', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const target = user.addresses.id(req.params.id);
    if (!target) return res.status(404).json({ error: 'Address not found.' });

    const parsed = parseAddressPayload({
      ...target.toObject(),
      ...req.body,
    });
    const errorMsg = validateAddressPayload(parsed);
    if (errorMsg) return res.status(400).json({ error: errorMsg });

    if (parsed.isDefault) {
      user.addresses.forEach((existing) => {
        existing.isDefault = String(existing._id) === String(target._id);
      });
    }

    Object.assign(target, parsed);
    await user.save();

    const safe = user.toSafeJSON();
    const updated = safe.addresses.find((a) => a.id === String(target._id));
    return res.json({
      address: updated,
      addresses: safe.addresses,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/user/addresses/:id
router.delete('/addresses/:id', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const target = user.addresses.id(req.params.id);
    if (!target) return res.status(404).json({ error: 'Address not found.' });

    const wasDefault = target.isDefault;
    target.deleteOne();

    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }

    await user.save();
    return res.json({ addresses: user.toSafeJSON().addresses });
  } catch (err) {
    return next(err);
  }
});

// POST /api/user/cards (Stores ONLY masked card metadata — never raw card number or CVV)
router.post('/cards', requireAuth, async (req, res, next) => {
  try {
    if (req.body?.cvv || req.body?.cardNumber) {
      return res.status(400).json({
        error: 'Raw card numbers and CVV must never be transmitted or stored.',
      });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const cardHolderName = String(req.body?.cardHolderName || '').trim();
    const network = String(req.body?.network || '').trim();
    const last4 = String(req.body?.last4 || '').replace(/\D/g, '');
    const expiryMonth = String(req.body?.expiryMonth || '').padStart(2, '0');
    const expiryYear = String(req.body?.expiryYear || '').trim();
    const isDefault = Boolean(req.body?.isDefault);

    if (!cardHolderName) {
      return res.status(400).json({ error: 'Cardholder name is required.' });
    }
    if (!ALLOWED_NETWORKS.includes(network)) {
      return res.status(400).json({ error: 'Unsupported card network.' });
    }
    if (!/^\d{4}$/.test(last4)) {
      return res.status(400).json({ error: 'last4 must be exactly 4 digits.' });
    }
    if (!/^(0[1-9]|1[0-2])$/.test(expiryMonth) || !/^\d{2,4}$/.test(expiryYear)) {
      return res.status(400).json({ error: 'Valid expiryMonth and expiryYear are required.' });
    }

    const maskedNumber = `XXXX XXXX XXXX ${last4}`;

    // Prevent exact duplicate saved cards
    const existing = user.savedCards.find(
      (c) =>
        c.network === network &&
        c.last4 === last4 &&
        c.expiryMonth === expiryMonth &&
        c.expiryYear === expiryYear
    );

    if (existing) {
      existing.cardHolderName = cardHolderName;
      if (isDefault) {
        user.savedCards.forEach((c) => {
          c.isDefault = String(c._id) === String(existing._id);
        });
      }
      await user.save();
      return res.json({ savedCards: user.toSafeJSON().savedCards });
    }

    if (isDefault || user.savedCards.length === 0) {
      user.savedCards.forEach((c) => {
        c.isDefault = false;
      });
    }

    user.savedCards.unshift({
      cardHolderName,
      network,
      last4,
      maskedNumber,
      expiryMonth,
      expiryYear,
      isDefault: isDefault || user.savedCards.length === 0,
    });

    await user.save();
    return res.status(201).json({ savedCards: user.toSafeJSON().savedCards });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/user/cards/:id
router.delete('/cards/:id', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const target = user.savedCards.id(req.params.id);
    if (!target) return res.status(404).json({ error: 'Saved card not found.' });

    const wasDefault = target.isDefault;
    target.deleteOne();

    if (wasDefault && user.savedCards.length > 0) {
      user.savedCards[0].isDefault = true;
    }

    await user.save();
    return res.json({ savedCards: user.toSafeJSON().savedCards });
  } catch (err) {
    return next(err);
  }
});

export default router;
