const mongoose = require('mongoose');

const dailyQuotaSchema = new mongoose.Schema(
  {
    dateKey: { type: String, required: true, unique: true, index: true }, // YYYY-MM-DD
    forgotEmailCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DailyQuota', dailyQuotaSchema);
