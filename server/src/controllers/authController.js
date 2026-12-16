const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiKey = require('../models/ApiKey');
const Notification = require('../models/Notification');
const DailyQuota = require('../models/DailyQuota');
const { getJwtSecret } = require('../middleware/auth');
const { validatePassword } = require('../middleware/validate');
const { validateRealEmail } = require('../utils/emailValidator');
const {
  sha256,
  generateVerificationArtifacts,
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require('../services/emailService');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), { expiresIn: '7d' });

const register = async (req, res, next) => {
  try {
    const { name, email, password, city } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    const pwdError = validatePassword(password);
    if (pwdError) {
      return res.status(400).json({ error: pwdError });
    }
    const emailCheck = await validateRealEmail(email);
    if (!emailCheck.valid) {
      return res.status(400).json({ error: emailCheck.error });
    }
    const existing = await User.findOne({ email: emailCheck.email });
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const { otp, rawToken, otpHash, verifyTokenHash, otpExpiresAt } = generateVerificationArtifacts();

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      city: city || 'Attock',
      role: 'runner',
      isVerified: false,
      otpCode: otpHash,
      verifyTokenHash,
      otpExpiresAt,
    });

    const keyVal = `arc-runner-${Math.random().toString(36).substring(2, 10)}`;
    await ApiKey.create({
      keyValue: keyVal,
      userId: user._id,
      label: `${user.name} Default Key`,
      role: 'runner',
      maxRows: 20,
      creditsLimit: 100,
    });

    await Notification.create({
      title: 'New Runner Signup',
      message: `${user.name} (${user.email}) registered from ${user.city}.`,
      type: 'signup',
      targetTab: 'overview',
    });

    await sendVerificationEmail({ email: user.email, name: user.name, otp, rawToken });
    res.status(201).json({
      requiresVerification: true,
      email: user.email,
      message: 'Verification email sent. Please check your inbox for the 6-digit code or link.',
    });
  } catch (err) {
    next(err);
  }
};

const verifyOtp = async (req, res, next) => {
  try {
    const { email, otpCode } = req.body;
    if (!email || !otpCode) {
      return res.status(400).json({ error: 'Email and 6-digit OTP code are required.' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      '+otpCode +otpExpiresAt -passwordHash'
    );
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    if (!user.otpCode || user.otpCode !== sha256(String(otpCode).trim())) {
      return res.status(400).json({ error: 'Invalid verification code.' });
    }
    if (!user.otpExpiresAt || user.otpExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({ error: 'Verification code expired. Please resend.' });
    }

    user.isVerified = true;
    user.otpCode = undefined;
    user.verifyTokenHash = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    const safeUser = await User.findById(user._id).select('-passwordHash');
    const userKey = await ApiKey.findOne({ userId: safeUser._id, status: 'active' });
    res.status(200).json({
      token: signToken(safeUser),
      user: safeUser,
      apiKey: userKey ? userKey.keyValue : null,
    });
  } catch (err) {
    next(err);
  }
};

const verifyLink = async (req, res, next) => {
  try {
    const { token, email } = req.query;
    if (!token || !email) {
      return res.status(400).json({ error: 'Verification token and email are required.' });
    }
    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select(
      '+verifyTokenHash +otpExpiresAt -passwordHash'
    );
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    if (!user.verifyTokenHash || user.verifyTokenHash !== sha256(String(token).trim())) {
      return res.status(400).json({ error: 'Invalid verification link.' });
    }
    if (!user.otpExpiresAt || user.otpExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({ error: 'Verification link expired. Please request a new code.' });
    }

    user.isVerified = true;
    user.otpCode = undefined;
    user.verifyTokenHash = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    const safeUser = await User.findById(user._id).select('-passwordHash');
    const userKey = await ApiKey.findOne({ userId: safeUser._id, status: 'active' });
    res.status(200).json({
      token: signToken(safeUser),
      user: safeUser,
      apiKey: userKey ? userKey.keyValue : null,
    });
  } catch (err) {
    next(err);
  }
};

const resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required.' });
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return res.status(404).json({ error: 'Account not found.' });

    const { otp, rawToken, otpHash, verifyTokenHash, otpExpiresAt } = generateVerificationArtifacts();
    user.otpCode = otpHash;
    user.verifyTokenHash = verifyTokenHash;
    user.otpExpiresAt = otpExpiresAt;
    await user.save();

    await sendVerificationEmail({ email: user.email, name: user.name, otp, rawToken });
    res.status(200).json({
      message: 'A new 6-digit verification code and link have been sent to your email.',
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const userWithHash = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!userWithHash) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, userWithHash.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const safeUser = await User.findById(userWithHash._id).select('-passwordHash');
    const userKey = await ApiKey.findOne({ userId: safeUser._id, status: 'active' });

    res.status(200).json({
      token: signToken(safeUser),
      user: safeUser,
      apiKey: userKey ? userKey.keyValue : null,
    });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res) => {
  res.status(200).json({ user: req.user });
};

const updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name', 'city', 'avatarUrl', 'coverUrl', 'weeklyGoalKm'];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    const updated = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select(
      '-passwordHash'
    );
    res.status(200).json({ user: updated });
  } catch (err) {
    next(err);
  }
};

const logWorkout = async (req, res, next) => {
  try {
    const { km, day } = req.body;
    const distance = Number(km);
    if (Number.isNaN(distance) || distance <= 0 || distance > 200) {
      return res.status(400).json({ error: 'Distance km must be between 0.1 and 200.' });
    }
    const user = await User.findById(req.user._id).select('-passwordHash');
    user.totalKm = Number((user.totalKm + distance).toFixed(1));
    user.weeklyCurrentKm = Number((user.weeklyCurrentKm + distance).toFixed(1));
    user.weeklyWorkoutsCompleted += 1;

    if (day && Array.isArray(user.weeklyDays)) {
      const target = user.weeklyDays.find((d) => d.day.toLowerCase() === String(day).toLowerCase());
      if (target) {
        target.status = 'done';
        target.km = Number((target.km + distance).toFixed(1));
      }
    }
    await user.save();
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

const getLeaderboard = async (_req, res, next) => {
  try {
    const runners = await User.find({})
      .select('name city clubBadge totalKm weeklyCurrentKm weeklyGoalKm level badges avatarUrl')
      .sort({ totalKm: -1 })
      .limit(25);
    res.status(200).json({ runners });
  } catch (err) {
    next(err);
  }
};

const getMyApiKey = async (req, res, next) => {
  try {
    let apiKey = await ApiKey.findOne({ userId: req.user._id, status: 'active' });
    if (!apiKey) {
      const keyVal = `arc-${req.user.role || 'runner'}-${Math.random().toString(36).substring(2, 10)}`;
      apiKey = await ApiKey.create({
        keyValue: keyVal,
        userId: req.user._id,
        label: `${req.user.name} Personal Key`,
        role: req.user.role || 'runner',
        maxRows: req.user.role === 'admin' ? 500 : req.user.role === 'organizer' ? 100 : 20,
        creditsLimit: req.user.role === 'admin' ? 1000 : 100,
      });
    }
    res.status(200).json({ apiKey });
  } catch (err) {
    next(err);
  }
};

const rotateMyApiKey = async (req, res, next) => {
  try {
    await ApiKey.updateMany({ userId: req.user._id, status: 'active' }, { status: 'revoked' });
    const keyVal = `arc-${req.user.role || 'runner'}-${Math.random().toString(36).substring(2, 10)}`;
    const apiKey = await ApiKey.create({
      keyValue: keyVal,
      userId: req.user._id,
      label: `${req.user.name} Personal Key`,
      role: req.user.role || 'runner',
      maxRows: req.user.role === 'admin' ? 500 : req.user.role === 'organizer' ? 100 : 20,
      creditsLimit: req.user.role === 'admin' ? 1000 : 100,
    });
    res.status(201).json({ apiKey });
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required.' });
    const normalized = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalized });
    if (!user) {
      return res.status(200).json({
        message: 'If an account exists for this email, a password reset link has been sent.',
      });
    }

    const now = new Date();
    const dateKey = now.toISOString().slice(0, 10);

    // Per-account limit: max 3/day
    const sameDay =
      user.forgotResetAt && user.forgotResetAt.toISOString().slice(0, 10) === dateKey;
    const currentCount = sameDay ? user.forgotCount || 0 : 0;
    if (currentCount >= 3) {
      return res.status(429).json({
        error: 'Daily password reset limit reached for this account (max 3 per day).',
      });
    }

    // Global daily limit: max 50/day
    const quota = await DailyQuota.findOneAndUpdate(
      { dateKey },
      { $setOnInsert: { dateKey, forgotEmailCount: 0 } },
      { upsert: true, new: true }
    );
    if (quota.forgotEmailCount >= 50) {
      return res.status(429).json({
        error: 'Global daily password reset email limit reached. Please try again tomorrow.',
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = sha256(rawToken);
    user.resetExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    user.forgotCount = currentCount + 1;
    user.forgotResetAt = now;
    await user.save();

    await DailyQuota.findOneAndUpdate({ dateKey }, { $inc: { forgotEmailCount: 1 } });
    await sendPasswordResetEmail({ email: user.email, name: user.name, rawToken });

    res.status(200).json({
      message: 'If an account exists for this email, a password reset link has been sent.',
    });
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { email, token, newPassword } = req.body;
    if (!email || !token || !newPassword) {
      return res.status(400).json({ error: 'Email, reset token, and newPassword are required.' });
    }
    const pwdError = validatePassword(newPassword);
    if (pwdError) {
      return res.status(400).json({ error: pwdError });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select(
      '+resetTokenHash +resetExpiresAt +passwordHash'
    );
    if (!user || !user.resetTokenHash || user.resetTokenHash !== sha256(String(token).trim())) {
      return res.status(400).json({ error: 'Invalid or expired password reset link.' });
    }
    if (!user.resetExpiresAt || user.resetExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({ error: 'Password reset link has expired.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetTokenHash = undefined;
    user.resetExpiresAt = undefined;
    await user.save();

    res.status(200).json({ message: 'Password updated successfully. You can now sign in.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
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
};
