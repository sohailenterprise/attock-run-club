const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    pricePKR: { type: Number, required: true, min: 0 },
    category: { type: String, default: 'Apparel' },
    sizes: { type: [String], default: ['S', 'M', 'L', 'XL'] },
    colors: { type: [String], default: ['ARC Orange', 'Midnight Black'] },
    stock: { type: Number, default: 25, min: 0 },
    imageUrl: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    salesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
