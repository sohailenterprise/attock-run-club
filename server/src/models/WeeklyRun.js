const mongoose = require('mongoose');

const weeklyRunSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    day: { type: String, required: true },
    time: { type: String, required: true },
    title: { type: String, required: true },
    location: { type: String, required: true },
    meetingPoint: { type: String, required: true },
    pace: { type: String, required: true },
    distanceKm: { type: Number, required: true },
    focusPoints: { type: [String], default: [] },
    routeCoords: {
      lat: { type: Number, default: 33.7667 },
      lng: { type: Number, default: 72.3609 },
    },
    stravaUrl: { type: String, default: 'https://www.strava.com/clubs/attockrunclub' },
    whatsappUrl: { type: String, default: 'https://wa.me/923005550199?text=Join%20Attock%20Run%20Club' },
    coverImage: { type: String, default: '' },
    pacerName: { type: String, default: 'Coach Bilal' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeeklyRun', weeklyRunSchema);
