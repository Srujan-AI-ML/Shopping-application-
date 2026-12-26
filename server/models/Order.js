import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: '' },
    variant: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      index: true,
    },
    userEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
    },
    shippingAddress: {
      fullName: { type: String, required: true },
      mobile: { type: String, required: true },
      pincode: { type: String, required: true },
      flatBuilding: { type: String, required: true },
      areaStreet: { type: String, required: true },
      landmark: { type: String, default: '' },
      city: { type: String, required: true },
      state: { type: String, required: true },
      addressType: { type: String, default: 'Home' },
    },
    paymentMethod: {
      type: String,
      enum: ['CARD', 'UPI', 'NETBANKING', 'COD'],
      required: true,
    },
    paymentDetails: {
      maskedCard: { type: String, default: null },
      cardNetwork: { type: String, default: null },
      upiId: { type: String, default: null },
      bankName: { type: String, default: null },
    },
    pricing: {
      subtotal: { type: Number, required: true },
      delivery: { type: Number, required: true, default: 0 },
      gst: { type: Number, required: true, default: 0 },
      discount: { type: Number, required: true, default: 0 },
      total: { type: Number, required: true },
    },
    status: {
      type: String,
      default: 'Ordered',
    },
    estimatedDelivery: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

export const Order = mongoose.model('Order', orderSchema);
export default Order;
