const Notification = require('../models/Notification');

const listNotifications = async (_req, res, next) => {
  try {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({}).sort({ createdAt: -1 }).limit(30),
      Notification.countDocuments({ isRead: false }),
    ]);
    res.status(200).json({ notifications, unreadCount });
  } catch (err) {
    next(err);
  }
};

const markAllRead = async (_req, res, next) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true });
    res.status(200).json({ message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
};

const markOneRead = async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ error: 'Notification not found.' });
    res.status(200).json({ notification });
  } catch (err) {
    next(err);
  }
};

module.exports = { listNotifications, markAllRead, markOneRead };
