const router = require('express').Router();
const {
  getOverviewAnalytics,
  listAllRegistrations,
  updateRegistrationVerification,
  listAllShopOrders,
  updateShopOrderStatus,
  listApiKeys,
  createApiKey,
  toggleApiKeyStatus,
  resetApiKeyCredits,
} = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/auth');
const { cacheMiddleware } = require('../middleware/cache');

router.use(authenticate, requireRole('admin', 'organizer'));

router.get('/overview', cacheMiddleware(60), getOverviewAnalytics);
router.get('/analytics', cacheMiddleware(60), getOverviewAnalytics);
router.get('/registrations', listAllRegistrations);
router.patch('/registrations/:id/verify', updateRegistrationVerification);
router.get('/shop-orders', listAllShopOrders);
router.patch('/shop-orders/:id', updateShopOrderStatus);
router.get('/api-keys', listApiKeys);
router.post('/api-keys', createApiKey);
router.patch('/api-keys/:id/toggle', toggleApiKeyStatus);
router.patch('/api-keys/:id/reset', resetApiKeyCredits);

module.exports = router;
