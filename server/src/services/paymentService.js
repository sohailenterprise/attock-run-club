const crypto = require('crypto');

const PK_PHONE_REGEX = /^03\d{9}$/;

const createStripeIntent = async ({ amountPKR, description = 'Attock Run Club Checkout' }) => {
  const amount = Number(amountPKR);
  if (!amount || Number.isNaN(amount) || amount <= 0) {
    const err = new Error('Valid amountPKR > 0 is required.');
    err.statusCode = 400;
    throw err;
  }

  const secret = process.env.STRIPE_SECRET_KEY;
  if (secret && secret.startsWith('sk_')) {
    try {
      const Stripe = require('stripe');
      const stripe = new Stripe(secret);
      const intent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency: 'pkr',
        description,
        automatic_payment_methods: { enabled: true },
      });
      return {
        mode: 'stripe_sdk',
        paymentIntentId: intent.id,
        clientSecret: intent.client_secret,
        transactionRef: intent.id,
        status: intent.status,
      };
    } catch (sdkErr) {
      if (sdkErr.code !== 'MODULE_NOT_FOUND') {
        const err = new Error(sdkErr.message || 'Stripe PaymentIntent failed.');
        err.statusCode = 402;
        throw err;
      }
    }
  }

  const ref = `pi_arc_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
  return {
    mode: 'stripe_sandbox',
    paymentIntentId: ref,
    clientSecret: `${ref}_secret_sandbox`,
    transactionRef: ref,
    status: 'requires_confirmation',
  };
};

const confirmStripePayment = async ({ paymentIntentId, cardNumber }) => {
  const cleanCard = String(cardNumber || '').replace(/\s+/g, '');
  if (cleanCard.endsWith('0002') || cleanCard.endsWith('0004')) {
    const err = new Error('Card was declined by issuer.');
    err.statusCode = 402;
    throw err;
  }

  const secret = process.env.STRIPE_SECRET_KEY;
  if (secret && secret.startsWith('sk_') && paymentIntentId && !paymentIntentId.startsWith('pi_arc_')) {
    try {
      const Stripe = require('stripe');
      const stripe = new Stripe(secret);
      const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
      if (intent.status !== 'succeeded') {
        const err = new Error(`Stripe payment not succeeded (status: ${intent.status}).`);
        err.statusCode = 402;
        throw err;
      }
      return {
        verified: true,
        paymentMethod: 'stripe',
        paymentStatus: 'paid',
        verificationStatus: 'verified',
        transactionRef: intent.id,
      };
    } catch (err) {
      if (err.statusCode) throw err;
    }
  }

  if (cleanCard.length < 12) {
    const err = new Error('Invalid card number.');
    err.statusCode = 400;
    throw err;
  }

  return {
    verified: true,
    paymentMethod: 'stripe',
    paymentStatus: 'paid',
    verificationStatus: 'verified',
    transactionRef: paymentIntentId || `pi_arc_${Date.now().toString(36)}`,
  };
};

const processEasypaisa = async ({ mobileNumber, cnicLast4, amountPKR }) => {
  const cleanPhone = String(mobileNumber || '').replace(/[\s-]/g, '');
  if (!PK_PHONE_REGEX.test(cleanPhone)) {
    const err = new Error('Easypaisa mobile number must be 11 digits starting with 03 (03XXXXXXXXX).');
    err.statusCode = 400;
    throw err;
  }
  const cleanCnic = String(cnicLast4 || '').trim();
  if (!/^\d{4}$/.test(cleanCnic) && !/^\d{13}$/.test(cleanCnic.replace(/-/g, ''))) {
    const err = new Error('Please enter valid CNIC last 4 digits or 13-digit CNIC.');
    err.statusCode = 400;
    throw err;
  }
  const amount = Number(amountPKR);
  if (!amount || Number.isNaN(amount) || amount <= 0) {
    const err = new Error('Valid amountPKR > 0 is required.');
    err.statusCode = 400;
    throw err;
  }

  const storeId = process.env.EASYPAISA_STORE_ID || 'ARC-SANDBOX';
  const hashKey = process.env.EASYPAISA_HASH_KEY || '';
  const transactionRef = `EP-${storeId.slice(0, 6)}-${Date.now().toString().slice(-6)}`;

  let signature = '';
  if (hashKey) {
    signature = crypto
      .createHmac('sha256', hashKey)
      .update(`${storeId}|${transactionRef}|${amount}|${cleanPhone}`)
      .digest('hex');
  }

  return {
    status: 'initiated',
    paymentMethod: 'easypaisa',
    paymentStatus: 'paid',
    verificationStatus: 'pending_review',
    transactionRef,
    signature,
    message: `Easypaisa transfer recorded for ${cleanPhone} (pending team verification).`,
  };
};

module.exports = {
  createStripeIntent,
  confirmStripePayment,
  processEasypaisa,
};
