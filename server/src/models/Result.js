const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    bib: { type: String, required: true, index: true, trim: true },
    runnerName: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['Male', 'Female'], required: true },
    category: {
      type: String,
      enum: ['5 Km', '10 Km', '21.1 Km', '42.2 Km'],
      required: true,
    },
    position: { type: Number, required: true },
    chipTime: { type: String, required: true },
    chipSeconds: { type: Number, default: 0 },
    gap: { type: String, default: '+0:00' },
    startTime: { type: String, default: '06:30:00' },
    finishTime: { type: String, required: true },
    status: { type: String, enum: ['Finished', 'DNF', 'DNS'], default: 'Finished' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Result', resultSchema);
