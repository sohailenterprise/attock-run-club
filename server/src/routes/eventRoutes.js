const router = require('express').Router();
const {
  listEvents,
  getEventBySlug,
  unlockAccessCode,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', listEvents);
router.get('/:slug', getEventBySlug);
router.post('/:slug/unlock', unlockAccessCode);
router.post('/', authenticate, requireRole('admin', 'organizer'), createEvent);
router.patch('/:id', authenticate, requireRole('admin', 'organizer'), updateEvent);
router.delete('/:id', authenticate, requireRole('admin', 'organizer'), deleteEvent);

module.exports = router;
