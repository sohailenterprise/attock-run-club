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
const { cacheMiddleware, invalidateCache } = require('../middleware/cache');

const clearEventCache = (_req, _res, next) => {
  invalidateCache('/api/events');
  next();
};

router.get('/', cacheMiddleware(180), listEvents);
router.get('/:slug', getEventBySlug);
router.post('/:slug/unlock', unlockAccessCode);
router.post('/', authenticate, requireRole('admin', 'organizer'), clearEventCache, createEvent);
router.patch('/:id', authenticate, requireRole('admin', 'organizer'), clearEventCache, updateEvent);
router.delete('/:id', authenticate, requireRole('admin', 'organizer'), clearEventCache, deleteEvent);

module.exports = router;
