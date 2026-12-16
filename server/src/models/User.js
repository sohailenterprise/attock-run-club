const mongoose = require('mongoose');

const weeklyDaySchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    status: { type: String, enum: ['done', 'planned', 'rest', 'missed'], default: 'rest' },
    km: { type: Number, default: 0 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['runner', 'organizer', 'admin'], default: 'runner' },
    city: { type: String, default: 'Attock' },
    clubBadge: { type: String, default: 'Attock Club' },
    avatarUrl: { type: String, default: '' },
    coverUrl: { type: String, default: '' },
    weeklyGoalKm: { type: Number, default: 30 },
    weeklyWorkoutsCompleted: { type: Number, default: 0 },
    weeklyWorkoutsTarget: { type: Number, default: 5 },
    weeklyCurrentKm: { type: Number, default: 0 },
    weeklyDays: {
      type: [weeklyDaySchema],
      default: [
        { day: 'Mon', status: 'rest', km: 0 },
        { day: 'Tue', status: 'rest', km: 0 },
        { day: 'Wed', status: 'rest', km: 0 },
        { day: 'Thu', status: 'rest', km: 0 },
        { day: 'Fri', status: 'rest', km: 0 },
        { day: 'Sat', status: 'rest', km: 0 },
        { day: 'Sun', status: 'rest', km: 0 },
      ],
    },
    totalKm: { type: Number, default: 0 },
    followersCount: { type: Number, default: 0 },
    followingCount: { type: Number, default: 0 },
    level: { type: String, default: 'New Runner Lv. 1' },
    badges: { type: [String], default: [] },
    isVerified: { type: Boolean, default: true },
    otpCode: { type: String, select: false },
    verifyTokenHash: { type: String, select: false },
    otpExpiresAt: { type: Date, select: false },
    forgotCount: { type: Number, default: 0 },
    forgotResetAt: { type: Date, default: null },
    resetTokenHash: { type: String, select: false },
    resetExpiresAt: { type: Date, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
