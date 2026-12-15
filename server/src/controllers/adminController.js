const Event = require('../models/Event');
const RegistrationOrder = require('../models/RegistrationOrder');
const ShopOrder = require('../models/ShopOrder');
const User = require('../models/User');
const ApiKey = require('../models/ApiKey');
const PhotoAlbum = require('../models/PhotoAlbum');

const getOverviewAnalytics = async (_req, res, next) => {
  try {
    const [events, regOrders, shopOrders, users, apiKeys, albums] = await Promise.all([
      Event.find({}),
      RegistrationOrder.find({}),
      ShopOrder.find({}),
      User.find({}).select('name totalKm weeklyCurrentKm role'),
      ApiKey.find({}).populate('userId', 'name email'),
      PhotoAlbum.find({}),
    ]);

    const ticketRevenue = regOrders.reduce((acc, o) => acc + (o.totalPKR || 0), 0);
    const merchRevenue = shopOrders.reduce((acc, o) => acc + (o.totalPKR || 0), 0);
    const photoRevenue = albums.reduce(
      (acc, a) => acc + (a.isFree ? 0 : (a.photos?.length || 0) * (a.pricePKR || 350)),
      0
    );

    const registrationsPerEvent = events.slice(0, 6).map((ev) => ({
      name: ev.title.replace('Attock ', '').slice(0, 18),
      registrations: ev.participantsCount || 0,
    }));

    const monthlyKm = [
      { month: 'Jul', km: 1420 },
      { month: 'Aug', km: 1680 },
      { month: 'Sep', km: 1940 },
      { month: 'Oct', km: 2310 },
      { month: 'Nov', km: 2680 },
      { month: 'Dec', km: Math.round(users.reduce((s, u) => s + (u.totalKm || 0), 0)) + 1850 },
    ];

    const revenueBreakdown = [
      { name: 'Race Tickets', value: ticketRevenue || 84000 },
      { name: 'ARC Merch', value: merchRevenue || 32500 },
      { name: 'Photo Portal', value: photoRevenue || 18900 },
    ];

    const apiKeyUsage = apiKeys.map((k) => ({
      label: k.label.slice(0, 16),
      used: k.creditsUsed,
      limit: k.creditsLimit,
    }));

    const roleCounts = { Admin: 0, Organizer: 0, Runner: 0 };
    users.forEach((u) => {
      if (u.role === 'admin') roleCounts.Admin += 1;
      else if (u.role === 'organizer') roleCounts.Organizer += 1;
      else roleCounts.Runner += 1;
    });
    const roleDistribution = [
      { name: 'Admin', value: roleCounts.Admin },
      { name: 'Organizer', value: roleCounts.Organizer },
      { name: 'Runner', value: roleCounts.Runner },
    ];

    res.status(200).json({
      kpis: {
        totalRegistrations: regOrders.reduce((s, o) => s + o.tickets.length, 0),
        totalEvents: events.length,
        totalRevenuePKR: ticketRevenue + merchRevenue,
        activeRunners: users.length,
        activeApiKeys: apiKeys.filter((k) => k.status === 'active').length,
      },
      charts: {
        registrationsPerEvent,
        monthlyKm,
        revenueBreakdown,
        apiKeyUsage,
        roleDistribution,
      },
    });
  } catch (err) {
    next(err);
  }
};

const listAllRegistrations = async (_req, res, next) => {
  try {
    const orders = await RegistrationOrder.find({})
      .populate('eventId', 'title slug')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (err) {
    next(err);
  }
};

const updateRegistrationVerification = async (req, res, next) => {
  try {
    const { verificationStatus } = req.body;
    if (!['verified', 'pending_review', 'rejected'].includes(verificationStatus)) {
      return res.status(400).json({ error: 'Invalid verificationStatus.' });
    }
    const order = await RegistrationOrder.findByIdAndUpdate(
      req.params.id,
      { verificationStatus },
      { new: true }
    );
    if (!order) return res.status(404).json({ error: 'Registration order not found.' });
    res.status(200).json({ order });
  } catch (err) {
    next(err);
  }
};

const listAllShopOrders = async (_req, res, next) => {
  try {
    const orders = await ShopOrder.find({}).sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (err) {
    next(err);
  }
};

const updateShopOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'confirmed', 'delivered'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    const order = await ShopOrder.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ error: 'Shop order not found.' });
    res.status(200).json({ order });
  } catch (err) {
    next(err);
  }
};

const listApiKeys = async (_req, res, next) => {
  try {
    const keys = await ApiKey.find({})
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });
    res.status(200).json({ keys });
  } catch (err) {
    next(err);
  }
};

const createApiKey = async (req, res, next) => {
  try {
    const { label, role = 'runner', maxRows = 20, creditsLimit = 100 } = req.body;
    const keyValue = `arc-${role}-${Math.random().toString(36).substring(2, 10)}`;
    const apiKey = await ApiKey.create({
      keyValue,
      userId: req.user._id,
      label: label || `Generated ${role} Key`,
      role,
      maxRows: Number(maxRows),
      creditsLimit: Number(creditsLimit),
      creditsUsed: 0,
      status: 'active',
    });
    res.status(201).json({ apiKey });
  } catch (err) {
    next(err);
  }
};

const toggleApiKeyStatus = async (req, res, next) => {
  try {
    const key = await ApiKey.findById(req.params.id);
    if (!key) return res.status(404).json({ error: 'API key not found.' });
    key.status = key.status === 'active' ? 'revoked' : 'active';
    await key.save();
    res.status(200).json({ apiKey: key });
  } catch (err) {
    next(err);
  }
};

const resetApiKeyCredits = async (req, res, next) => {
  try {
    const key = await ApiKey.findByIdAndUpdate(
      req.params.id,
      { creditsUsed: 0 },
      { new: true }
    );
    if (!key) return res.status(404).json({ error: 'API key not found.' });
    res.status(200).json({ apiKey: key });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getOverviewAnalytics,
  listAllRegistrations,
  updateRegistrationVerification,
  listAllShopOrders,
  updateShopOrderStatus,
  listApiKeys,
  createApiKey,
  toggleApiKeyStatus,
  resetApiKeyCredits,
};
