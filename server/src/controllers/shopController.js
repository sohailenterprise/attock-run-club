const Product = require('../models/Product');

const listProducts = async (req, res, next) => {
  try {
    const { sort = 'best', q = '', category } = req.query;
    const filter = {};
    if (q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }
    if (category && category !== 'All') filter.category = category;

    let sortObj = { isFeatured: -1, salesCount: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };
    else if (sort === 'price_desc') sortObj = { pricePKR: -1 };
    else if (sort === 'price_asc') sortObj = { pricePKR: 1 };

    const products = await Product.find(filter).sort(sortObj);
    res.status(200).json({ products });
  } catch (err) {
    next(err);
  }
};

const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.status(200).json({ product });
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, description, pricePKR, category, stock, imageUrl, sizes, colors } = req.body;
    const slug =
      req.body.slug ||
      `${name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;
    const product = await Product.create({
      slug,
      name,
      description,
      pricePKR: Number(pricePKR),
      category: category || 'Apparel',
      stock: Number(stock ?? 25),
      imageUrl: imageUrl || '',
      sizes: Array.isArray(sizes) ? sizes : ['S', 'M', 'L', 'XL'],
      colors: Array.isArray(colors) ? colors : ['ARC Orange', 'Midnight Black'],
    });
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.status(200).json({ product });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Product not found.' });
    res.status(200).json({ message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
