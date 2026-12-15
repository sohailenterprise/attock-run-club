const router = require('express').Router();
const RegistrationOrder = require('../models/RegistrationOrder');
const {
  createOrder,
  getMyOrders,
  getOrderById,
  createShopOrder,
  getMyShopOrders,
} = require('../controllers/orderController');
const { authenticate, optionalAuth } = require('../middleware/auth');
const requireOwnershipOrAdmin = require('../middleware/ownership');
const { validateRegistrationOrder } = require('../middleware/validate');

router.post('/', authenticate, validateRegistrationOrder, createOrder);
router.get('/my', authenticate, getMyOrders);
router.get('/shop/my', authenticate, getMyShopOrders);
router.post('/shop', optionalAuth, createShopOrder);
router.get(
  '/:id',
  authenticate,
  requireOwnershipOrAdmin(async (req) => {
    const order = await RegistrationOrder.findById(req.params.id);
    return order ? order.userId : null;
  }),
  getOrderById
);

module.exports = router;
