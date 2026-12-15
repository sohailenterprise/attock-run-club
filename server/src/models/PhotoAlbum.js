const mongoose = require('mongoose');

const photoItemSchema = new mongoose.Schema({
  url: { type: String, required: true },
  watermarkedUrl: { type: String, required: true },
  bibNumbers: { type: [String], default: [] },
  hasBib: { type: Boolean, default: true },
  photographer: { type: String, default: 'ARC Media' },
  pricePKR: { type: Number, default: 350 },
  likesCount: { type: Number, default: 0 },
});

const missingReportSchema = new mongoose.Schema({
  runnerName: { type: String, required: true },
  email: { type: String, required: true },
  bib: { type: String, required: true },
  description: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

const photoAlbumSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
    title: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String, default: 'Attock' },
    isFree: { type: Boolean, default: false },
    pricePKR: { type: Number, default: 350 },
    rewardCode40Pct: { type: String, default: 'PHOTO40' },
    coverImage: { type: String, default: '' },
    photos: { type: [photoItemSchema], default: [] },
    missingReports: { type: [missingReportSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PhotoAlbum', photoAlbumSchema);
