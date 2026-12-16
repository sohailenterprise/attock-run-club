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
const { cacheMiddleware, invalidateCache } = require('../middleware/cache');

const clearCommunityCache = (_req, _res, next) => {
  invalidateCache('/api/community');
  next();
};

router.get('/runs', cacheMiddleware(180), listWeeklyRuns);
router.get('/runs/:slug', getWeeklyRunBySlug);
router.post('/runs', authenticate, requireRole('admin', 'organizer'), clearCommunityCache, createWeeklyRun);
router.delete('/runs/:id', authenticate, requireRole('admin', 'organizer'), clearCommunityCache, deleteWeeklyRun);

router.get('/adventures', cacheMiddleware(180), listAdventures);
router.get('/adventures/:slug', getAdventureBySlug);

router.get('/blog', cacheMiddleware(180), listBlogPosts);
router.post('/blog', optionalAuth, clearCommunityCache, createBlogPost);
router.patch('/blog/:id/pin', authenticate, requireRole('admin', 'organizer'), clearCommunityCache, togglePinBlogPost);
router.post('/blog/:id/summarize', summarizeBlogPost);

module.exports = router;
