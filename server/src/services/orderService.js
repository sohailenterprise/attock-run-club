const mongoose = require('mongoose');
const Event = require('../models/Event');
const RegistrationOrder = require('../models/RegistrationOrder');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const { generateBibNumber, generateRewardCode40Pct } = require('../utils/helpers');

const createRegistrationOrder = async ({ userId, payload }) => {
  const {
    eventId,
    tickets,
    deliveryMethod,
    deliveryAddress,
    accessCode,
    disclaimerAccepted,
    paymentMethod = 'cod',
    paymentStatus,
    transactionRef = '',
  } = payload;

  const event = await Event.findById(eventId);
  if (!event) {
    const err = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  const openTier =
    event.pricingTiers.find((t) => t.status === 'open') ||
    event.pricingTiers[0] || { pricePKR: event.startingPricePKR || 2000 };

  let subtotal = 0;
  const preparedTickets = tickets.map((t, idx) => {
    const basePrice = Number(t.pricePKR) || openTier.pricePKR || 2000;
    const shirtAddon = t.buyShirt ? 1500 : 0;
    subtotal += basePrice + shirtAddon;
    return {
      ...t,
      phonePK: String(t.phonePK).replace(/[\s-]/g, ''),
      bibNumber: generateBibNumber(idx),
      pricePKR: basePrice + shirtAddon,
    };
  });

  let discountPKR = 0;
  let accessCodeUsed = '';
  if (accessCode) {
    const foundCode = event.accessCodes.find(
      (c) => c.isActive && c.code.toUpperCase() === String(accessCode).trim().toUpperCase()
    );
    if (foundCode) {
      discountPKR = Math.round((subtotal * foundCode.discountPercent) / 100);
      accessCodeUsed = foundCode.code;
    }
  }

  const shippingCostPKR = deliveryMethod === 'shipping' ? 350 : 0;
  const totalPKR = Math.max(0, subtotal - discountPKR + shippingCostPKR);
  const rewardCode40Pct = generateRewardCode40Pct();

  const resolvedPaymentMethod = ['cod', 'stripe', 'easypaisa'].includes(paymentMethod)
    ? paymentMethod
    : 'cod';
  const resolvedPaymentStatus =
    paymentStatus || (resolvedPaymentMethod === 'cod' ? 'pending_cod' : 'paid');
  const verificationStatus =
    resolvedPaymentMethod === 'stripe' && resolvedPaymentStatus === 'paid'
      ? 'verified'
      : 'pending_review';

  const orderData = {
    userId,
    eventId: event._id,
    tickets: preparedTickets,
    deliveryMethod: deliveryMethod || 'pickup',
    deliveryAddress: deliveryAddress || '',
    shippingCostPKR,
    accessCodeUsed,
    discountPKR,
    totalPKR,
    disclaimerAcceptedAt: disclaimerAccepted ? new Date() : new Date(),
    rewardCode40Pct,
    paymentMethod: resolvedPaymentMethod,
    paymentStatus: resolvedPaymentStatus,
    verificationStatus,
    transactionRef: transactionRef || (resolvedPaymentMethod === 'cod' ? `COD-${Date.now().toString().slice(-6)}` : ''),
    status: 'confirmed',
  };

  // Attempt Mongoose transaction; gracefully fall back to atomic ops on standalone MongoDB
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
    const [created] = await RegistrationOrder.create([orderData], { session });
    await Event.findByIdAndUpdate(
      event._id,
      { $inc: { participantsCount: preparedTickets.length } },
      { session }
    );
    await AuditLog.create(
      [
        {
          userId,
          action: 'CREATE_REGISTRATION_ORDER',
          resource: `Event:${event.slug}`,
          statusCode: 201,
          details: `Issued ${preparedTickets.length} BIB(s) totaling PKR ${totalPKR}`,
        },
      ],
      { session }
    );
    await session.commitTransaction();
    await Notification.create({
      title: 'New Race Registration',
      message: `${preparedTickets[0]?.runnerName || 'Runner'} registered for ${event.title} (${preparedTickets.length} ticket).`,
      type: 'registration',
      targetTab: 'registrations',
    }).catch(() => {});
    return created;
  } catch (txErr) {
    if (session) {
      try {
        await session.abortTransaction();
      } catch (_) {}
    }
    // Standalone MongoDB does not support multi-document transactions (code 20 / IllegalOperation)
    const created = await RegistrationOrder.create(orderData);
    await Event.findByIdAndUpdate(event._id, {
      $inc: { participantsCount: preparedTickets.length },
    });
    await Notification.create({
      title: 'New Race Registration',
      message: `${preparedTickets[0]?.runnerName || 'Runner'} registered for ${event.title} (${preparedTickets.length} ticket).`,
      type: 'registration',
      targetTab: 'registrations',
    }).catch(() => {});
    return created;
  } finally {
    if (session) session.endSession();
  }
};

module.exports = { createRegistrationOrder };
