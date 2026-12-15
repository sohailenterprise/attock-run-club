const mongoose = require('mongoose');

const apiKeySchema = new mongoose.Schema(
  {
    keyValue: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    label: { type: String, default: 'Runner API Key' },
    role: { type: String, enum: ['runner', 'organizer', 'admin'], default: 'runner' },
    maxRows: { type: Number, default: 20, min: 1, max: 500 },
    creditsLimit: { type: Number, default: 100, min: 1 },
    creditsUsed: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['active', 'revoked'], default: 'active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ApiKey', apiKeySchema);
