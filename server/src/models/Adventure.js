const mongoose = require('mongoose');

const itineraryStepSchema = new mongoose.Schema(
  {
    dayLabel: { type: String, required: true },
    title: { type: String, required: true },
    details: { type: String, required: true },
  },
  { _id: false }
);

const adventureSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    category: { type: String, enum: ['ARC Adventures', 'Attock Khurd Trails', 'Backpacking Trips'], default: 'Attock Khurd Trails' },
    status: { type: String, enum: ['active', 'past'], default: 'active' },
    date: { type: Date, required: true },
    location: { type: String, required: true },
    pricePKR: { type: Number, required: true },
    difficulty: { type: String, default: 'Moderate' },
    distanceKm: { type: Number, default: 14 },
    elevationM: { type: Number, default: 420 },
    description: { type: String, default: '' },
    itinerary: { type: [itineraryStepSchema], default: [] },
    packingList: { type: [String], default: [] },
    included: { type: [String], default: [] },
    excluded: { type: [String], default: [] },
    cancellationPolicy: {
      type: String,
      default: '100% credit transfer up to 7 days before departure. 50% refund up to 72 hours prior.',
    },
    coverImage: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Adventure', adventureSchema);
