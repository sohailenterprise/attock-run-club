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

router.get('/', listProducts);
router.get('/:slug', getProductBySlug);
router.post('/', authenticate, requireRole('admin', 'organizer'), validateProductPayload, createProduct);
router.patch('/:id', authenticate, requireRole('admin', 'organizer'), updateProduct);
router.delete('/:id', authenticate, requireRole('admin', 'organizer'), deleteProduct);

module.exports = router;
