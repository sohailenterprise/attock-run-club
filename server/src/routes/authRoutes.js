const router = require('express').Router();
const {
  register,
  verifyOtp,
  verifyLink,
  resendOtp,
  forgotPassword,
  resetPassword,
  login,
  getMe,
  updateProfile,
  logWorkout,
  getLeaderboard,
  getMyApiKey,
  rotateMyApiKey,
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { createRateLimiter } = require('../middleware/rateLimit');

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many authentication requests. Please wait 15 minutes.',
});

router.use(authLimiter);

router.post('/register', register);
router.post('/verify-otp', verifyOtp);
router.get('/verify-link', verifyLink);
router.post('/resend-otp', resendOtp);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.patch('/me', authenticate, updateProfile);
router.post('/me/workout', authenticate, logWorkout);
router.get('/me/api-key', authenticate, getMyApiKey);
router.post('/me/api-key/rotate', authenticate, rotateMyApiKey);
router.get('/leaderboard', getLeaderboard);

module.exports = router;
