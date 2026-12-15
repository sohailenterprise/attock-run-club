const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    bibNumber: { type: String, required: true, index: true },
    category: { type: String, required: true },
    pricePKR: { type: Number, required: true },
    runnerName: { type: String, required: true, trim: true },
    fatherName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phonePK: { type: String, required: true, trim: true },
    whatsappOptIn: {
      announcements: { type: Boolean, default: true },
      raceUpdates: { type: Boolean, default: true },
    },
    city: { type: String, default: 'Attock' },
    nationality: { type: String, default: 'Pakistani' },
    cnic: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 10, max: 95 },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
    emergencyContact: { type: String, required: true },
    buyShirt: { type: Boolean, default: false },
    shirtSize: { type: String, default: 'M' },
  },
  { _id: false }
);

const registrationOrderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    tickets: { type: [ticketSchema], required: true },
    deliveryMethod: {
      type: String,
      enum: ['pickup', 'shipping'],
      default: 'pickup',
    },
    deliveryAddress: { type: String, default: '' },
    shippingCostPKR: { type: Number, default: 0 },
    accessCodeUsed: { type: String, default: '' },
    discountPKR: { type: Number, default: 0 },
    totalPKR: { type: Number, required: true },
    disclaimerAcceptedAt: { type: Date, required: true },
    rewardCode40Pct: { type: String, default: '' },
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
    verificationStatus: {
      type: String,
      enum: ['verified', 'pending_review', 'rejected'],
      default: 'pending_review',
    },
    transactionRef: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RegistrationOrder', registrationOrderSchema);
