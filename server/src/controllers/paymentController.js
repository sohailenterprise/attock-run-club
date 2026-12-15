const {
  createStripeIntent,
  confirmStripePayment,
  processEasypaisa,
} = require('../services/paymentService');

const createStripePaymentIntent = async (req, res, next) => {
  try {
    const result = await createStripeIntent(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

const confirmStripe = async (req, res, next) => {
  try {
    const result = await confirmStripePayment(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

const initiateEasypaisa = async (req, res, next) => {
  try {
    const result = await processEasypaisa(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

const verifyEasypaisa = async (req, res, next) => {
  try {
    const { transactionRef } = req.body;
    if (!transactionRef || !String(transactionRef).startsWith('EP-')) {
      return res.status(400).json({ error: 'Valid Easypaisa transactionRef is required.' });
    }
    res.status(200).json({
      verified: true,
      paymentStatus: 'paid',
      verificationStatus: 'pending_review',
      transactionRef,
      verifiedAt: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createStripePaymentIntent,
  confirmStripe,
  initiateEasypaisa,
  verifyEasypaisa,
};
