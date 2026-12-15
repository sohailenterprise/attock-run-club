const router = require('express').Router();
const {
  createStripePaymentIntent,
  confirmStripe,
  initiateEasypaisa,
  verifyEasypaisa,
} = require('../controllers/paymentController');

router.post('/create-intent', createStripePaymentIntent);
router.post('/stripe/create-intent', createStripePaymentIntent);
router.post('/stripe/confirm', confirmStripe);
router.post('/easypaisa/initiate', initiateEasypaisa);
router.post('/easypaisa/verify', verifyEasypaisa);

module.exports = router;
