const router = require('express').Router();
const {
  listNotifications,
  markAllRead,
  markOneRead,
} = require('../controllers/notificationController');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate, requireRole('admin', 'organizer'));

router.get('/', listNotifications);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', markOneRead);

module.exports = router;
