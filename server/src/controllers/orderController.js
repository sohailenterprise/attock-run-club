const RegistrationOrder = require('../models/RegistrationOrder');
const ShopOrder = require('../models/ShopOrder');
const Product = require('../models/Product');
const Notification = require('../models/Notification');
const { createRegistrationOrder } = require('../services/orderService');

const createOrder = async (req, res, next) => {
  try {
    const order = await createRegistrationOrder({
      userId: req.user._id,
      payload: req.body,
    });
    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await RegistrationOrder.find({ userId: req.user._id })
      .populate('eventId', 'title slug date location')
      .sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (err) {
    next(err);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await RegistrationOrder.findById(req.params.id).populate(
      'eventId',
      'title slug date location'
    );
    if (!order) return res.status(404).json({ error: 'Registration order not found.' });
    res.status(200).json({ order });
  } catch (err) {
    next(err);
  }
};

const createShopOrder = async (req, res, next) => {
  try {
    const {
      customerName,
      email,
      phonePK,
      address,
      items,
      paymentMethod = 'cod',
      paymentStatus,
      transactionRef = '',
    } = req.body;
    if (!customerName || !email || !phonePK || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Customer info and at least one item are required.' });
    }
    let totalPKR = 0;
    for (const item of items) {
      totalPKR += Number(item.pricePKR) * Number(item.qty || 1);
      if (item.productId) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: -(item.qty || 1), salesCount: item.qty || 1 },
        });
      }
    }
    const resolvedMethod = ['cod', 'stripe', 'easypaisa'].includes(paymentMethod) ? paymentMethod : 'cod';
    const resolvedStatus = paymentStatus || (resolvedMethod === 'cod' ? 'pending_cod' : 'paid');
    const order = await ShopOrder.create({
      userId: req.user ? req.user._id : undefined,
      customerName,
      email,
      phonePK,
      address: address || 'Pickup at Attock Stadium',
      items,
      totalPKR,
      paymentMethod: resolvedMethod,
      paymentStatus: resolvedStatus,
      transactionRef: transactionRef || (resolvedMethod === 'cod' ? `COD-${Date.now().toString().slice(-6)}` : ''),
      status: resolvedStatus === 'paid' ? 'confirmed' : 'pending',
    });
    await Notification.create({
      title: 'New Merch Order',
      message: `${customerName} placed a merch order for PKR ${totalPKR}.`,
      type: 'order',
      targetTab: 'shop',
    }).catch(() => {});
    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
};

const getMyShopOrders = async (req, res, next) => {
  try {
    const orders = await ShopOrder.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  createShopOrder,
  getMyShopOrders,
};
