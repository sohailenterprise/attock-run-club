const router = require('express').Router();
const {
  listProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/shopController');
const { authenticate, requireRole } = require('../middleware/auth');
const { validateProductPayload } = require('../middleware/validate');
const { cacheMiddleware, invalidateCache } = require('../middleware/cache');

const clearShopCache = (_req, _res, next) => {
  invalidateCache('/api/shop');
  next();
};

router.get('/', cacheMiddleware(180), listProducts);
router.get('/:slug', getProductBySlug);
router.post('/', authenticate, requireRole('admin', 'organizer'), validateProductPayload, clearShopCache, createProduct);
router.patch('/:id', authenticate, requireRole('admin', 'organizer'), clearShopCache, updateProduct);
router.delete('/:id', authenticate, requireRole('admin', 'organizer'), clearShopCache, deleteProduct);

module.exports = router;
