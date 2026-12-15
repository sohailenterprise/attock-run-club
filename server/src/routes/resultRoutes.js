const router = require('express').Router();
const {
  getEventResults,
  getEventPodiums,
  autocompleteResults,
  addResult,
} = require('../controllers/resultController');
const checkApiKeyAccess = require('../middleware/checkAccess');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/:eventId/podiums', getEventPodiums);
router.get('/:eventId/autocomplete', autocompleteResults);
router.get('/:eventId', checkApiKeyAccess, getEventResults);
router.post('/', authenticate, requireRole('admin', 'organizer'), addResult);

module.exports = router;
