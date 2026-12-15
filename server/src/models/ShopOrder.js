const mongoose = require('mongoose');

const shopOrderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    customerName: { type: String, required: true },
    email: { type: String, required: true },
    phonePK: { type: String, required: true },
    address: { type: String, default: 'Pickup at Attock Stadium' },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: { type: String, required: true },
        size: { type: String, default: 'M' },
        color: { type: String, default: 'ARC Orange' },
        engraving: { type: String, default: '' },
        qty: { type: Number, required: true, min: 1 },
        pricePKR: { type: Number, required: true },
      },
    ],
    totalPKR: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ['cod', 'stripe', 'easypaisa'],
      default: 'cod',
    },
    paymentStatus: {
      type: String,
      enum: ['pending_cod', 'paid', 'failed'],
      default: 'pending_cod',
    },
    transactionRef: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'delivered'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ShopOrder', shopOrderSchema);
