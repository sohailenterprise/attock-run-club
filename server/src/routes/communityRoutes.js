const router = require('express').Router();
const {
  listWeeklyRuns,
  getWeeklyRunBySlug,
  createWeeklyRun,
  deleteWeeklyRun,
  listAdventures,
  getAdventureBySlug,
  listBlogPosts,
  createBlogPost,
  togglePinBlogPost,
  summarizeBlogPost,
} = require('../controllers/communityController');
const { authenticate, optionalAuth, requireRole } = require('../middleware/auth');

router.get('/runs', listWeeklyRuns);
router.get('/runs/:slug', getWeeklyRunBySlug);
router.post('/runs', authenticate, requireRole('admin', 'organizer'), createWeeklyRun);
router.delete('/runs/:id', authenticate, requireRole('admin', 'organizer'), deleteWeeklyRun);

router.get('/adventures', listAdventures);
router.get('/adventures/:slug', getAdventureBySlug);

router.get('/blog', listBlogPosts);
router.post('/blog', optionalAuth, createBlogPost);
router.patch('/blog/:id/pin', authenticate, requireRole('admin', 'organizer'), togglePinBlogPost);
router.post('/blog/:id/summarize', summarizeBlogPost);

module.exports = router;
