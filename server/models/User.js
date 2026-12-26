import mongoose from 'mongoose';

const indianAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    flatBuilding: { type: String, required: true, trim: true },
    areaStreet: { type: String, required: true, trim: true },
    landmark: { type: String, default: '', trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    addressType: {
      type: String,
      enum: ['Home', 'Office'],
      default: 'Home',
    },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const savedCardSchema = new mongoose.Schema(
  {
    cardHolderName: { type: String, required: true, trim: true },
    network: {
      type: String,
      enum: ['Visa', 'Mastercard', 'RuPay', 'Amex'],
      required: true,
    },
    last4: { type: String, required: true, match: /^\d{4}$/ },
    maskedNumber: { type: String, required: true },
    expiryMonth: { type: String, required: true, match: /^(0[1-9]|1[0-2])$/ },
    expiryYear: { type: String, required: true, match: /^\d{2,4}$/ },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    passwordHash: {
      type: String,
      required: function requirePasswordForLocal() {
        return this.authProvider === 'local';
      },
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    addresses: {
      type: [indianAddressSchema],
      default: [],
    },
    savedCards: {
      type: [savedCardSchema],
      default: [],
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    sub: this.googleId || String(this._id),
    fullName: this.fullName,
    name: this.fullName,
    email: this.email,
    phone: this.phone || '',
    authProvider: this.authProvider,
    avatar: this.avatar || '',
    picture: this.avatar || '',
    emailVerified: this.authProvider === 'google',
    memberSince: this.createdAt
      ? new Date(this.createdAt).toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        })
      : '2026',
    addresses: (this.addresses || []).map((addr) => ({
      id: String(addr._id),
      _id: String(addr._id),
      fullName: addr.fullName,
      mobile: addr.mobile,
      phone: addr.mobile,
      pincode: addr.pincode,
      flatBuilding: addr.flatBuilding,
      flat: addr.flatBuilding,
      areaStreet: addr.areaStreet,
      area: addr.areaStreet,
      landmark: addr.landmark || '',
      city: addr.city,
      state: addr.state,
      addressType: addr.addressType || 'Home',
      isDefault: Boolean(addr.isDefault),
    })),
    savedCards: (this.savedCards || []).map((card) => ({
      id: String(card._id),
      _id: String(card._id),
      cardHolderName: card.cardHolderName,
      network: card.network,
      last4: card.last4,
      maskedNumber: card.maskedNumber,
      expiryMonth: card.expiryMonth,
      expiryYear: card.expiryYear,
      isDefault: Boolean(card.isDefault),
    })),
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const User = mongoose.model('User', userSchema);
export default User;
