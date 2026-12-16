const buckets = new Map();

const createRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 10, message } = {}) => {
  return (req, res, next) => {
    const key = req.ip || req.connection?.remoteAddress || 'unknown';
    const now = Date.now();
    const entry = buckets.get(key);

    if (!entry || now > entry.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= max) {
      return res.status(429).json({
        error: message || 'Too many requests from this IP. Please try again later.',
      });
    }

    entry.count += 1;
    return next();
  };
};

module.exports = { createRateLimiter };
