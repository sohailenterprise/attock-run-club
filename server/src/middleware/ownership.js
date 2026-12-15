const requireOwnershipOrAdmin = (getOwnerId) => async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (req.user.role === 'admin' || req.user.role === 'organizer') {
      return next();
    }
    const ownerId = await getOwnerId(req);
    if (!ownerId) {
      return res.status(404).json({ error: 'Resource not found.' });
    }
    if (String(ownerId) !== String(req.user._id)) {
      return res.status(403).json({
        error: 'Forbidden: you do not have permission to access another runner’s private data.',
      });
    }
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = requireOwnershipOrAdmin;
