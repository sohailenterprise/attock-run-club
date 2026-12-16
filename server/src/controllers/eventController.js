const Event = require('../models/Event');

const listEvents = async (req, res, next) => {
  try {
    const { series, isPast, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (series) filter.series = series;
    if (isPast !== undefined) filter.isPast = isPast === 'true';

    const safeLimit = Math.min(Math.max(1, Number(limit) || 12), 50);
    const safePage = Math.max(1, Number(page) || 1);
    const skip = (safePage - 1) * safeLimit;

    const [events, total] = await Promise.all([
      Event.find(filter).sort({ date: 1 }).skip(skip).limit(safeLimit).lean(),
      Event.countDocuments(filter),
    ]);

    res.status(200).json({
      events,
      items: events,
      page: safePage,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      total,
    });
  } catch (err) {
    next(err);
  }
};

const getEventBySlug = async (req, res, next) => {
  try {
    const event = await Event.findOne({ slug: req.params.slug });
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
};

const unlockAccessCode = async (req, res, next) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ error: 'Access code is required.' });
    }
    const event = await Event.findOne({ slug: req.params.slug });
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    const match = event.accessCodes.find(
      (c) => c.isActive && c.code.toUpperCase() === String(code).trim().toUpperCase()
    );
    if (!match) {
      return res.status(400).json({ error: 'Invalid or expired access code.' });
    }
    res.status(200).json({
      valid: true,
      code: match.code,
      discountPercent: match.discountPercent,
      message: `Access code ${match.code} unlocked ${match.discountPercent}% discount!`,
    });
  } catch (err) {
    next(err);
  }
};

const createEvent = async (req, res, next) => {
  try {
    const { title, slug, date, location, imageUrl, bannerUrl, coverImage } = req.body;
    if (!title || !slug || !date || !location) {
      return res.status(400).json({ error: 'title, slug, date, and location are required.' });
    }
    const event = await Event.create({
      ...req.body,
      coverImage: coverImage || imageUrl || bannerUrl || '',
    });
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Event not found.' });
    res.status(200).json({ message: 'Event deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listEvents,
  getEventBySlug,
  unlockAccessCode,
  createEvent,
  updateEvent,
  deleteEvent,
};
