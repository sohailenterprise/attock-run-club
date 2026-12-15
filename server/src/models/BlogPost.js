const mongoose = require('mongoose');

const blogPostSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    category: {
      type: String,
      enum: ['Announcement', 'Training', 'Community', 'Race Recap'],
      default: 'Community',
    },
    authorName: { type: String, default: 'ARC Editorial' },
    isPinned: { type: Boolean, default: false },
    aiSummary: { type: String, default: '' },
    coverImage: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BlogPost', blogPostSchema);
