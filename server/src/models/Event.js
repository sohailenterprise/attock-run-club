const mongoose = require('mongoose');

const pricingTierSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    pricePKR: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['sold_out', 'open', 'upcoming'], default: 'open' },
    description: { type: String, default: '' },
  },
  { _id: false }
);

const accessCodeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, uppercase: true, trim: true },
    discountPercent: { type: Number, required: true, min: 1, max: 100 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true, trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '' },
    series: {
      type: String,
      enum: ['attock-marathon', 'trail', 'endurance', 'road'],
      default: 'road',
    },
    editionYear: { type: Number, default: 2027 },
    isPast: { type: Boolean, default: false },
    isFlagship: { type: Boolean, default: false },
    date: { type: Date, required: true },
    location: { type: String, required: true },
    distances: { type: [String], default: ['5 Km', '10 Km', '21.1 Km'] },
    startingPricePKR: { type: Number, default: 2000 },
    pricingTiers: { type: [pricingTierSchema], default: [] },
    accessCodes: { type: [accessCodeSchema], default: [] },
    routeCoords: {
      lat: { type: Number, default: 33.7667 },
      lng: { type: Number, default: 72.3609 },
      waypoints: { type: [[Number]], default: [] },
    },
    participantsCount: { type: Number, default: 0 },
    elevationGainM: { type: Number, default: 120 },
    cutOffHours: { type: Number, default: 6 },
    bibCollectionInfo: {
      type: String,
      default: 'Collect your BIB & timing chip 1 day prior at Attock Stadium Gate 2 (10:00 AM – 6:00 PM).',
    },
    coverImage: { type: String, default: '' },
    description: { type: String, default: '' },
    faqs: { type: [faqSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
