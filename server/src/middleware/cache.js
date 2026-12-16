let store;
try {
  const NodeCache = require('node-cache');
  const nc = new NodeCache({ useClones: false });
  store = {
    get: (k) => nc.get(k),
    set: (k, v, ttl) => nc.set(k, v, ttl),
    keys: () => nc.keys(),
    del: (k) => nc.del(k),
  };
} catch {
  const map = new Map();
  store = {
    get: (k) => {
      const entry = map.get(k);
      if (!entry) return undefined;
      if (Date.now() > entry.expiresAt) {
        map.delete(k);
        return undefined;
      }
      return entry.value;
    },
    set: (k, v, ttl) => {
      map.set(k, { value: v, expiresAt: Date.now() + ttl * 1000 });
    },
    keys: () => Array.from(map.keys()),
    del: (k) => map.delete(k),
  };
}

const cacheMiddleware = (ttlSeconds = 180) => (req, res, next) => {
  if (req.method !== 'GET' || req.headers.authorization || req.headers['x-api-key']) {
    return next();
  }

  const key = req.originalUrl;
  const cached = store.get(key);
  if (cached !== undefined) {
    res.setHeader('X-Cache', 'HIT');
    return res.status(200).json(cached);
  }

  res.setHeader('X-Cache', 'MISS');
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      store.set(key, body, ttlSeconds);
    }
    return originalJson(body);
  };
  return next();
};

const invalidateCache = (prefix) => {
  const allKeys = store.keys();
  allKeys.forEach((k) => {
    if (k.startsWith(prefix)) {
      store.del(k);
    }
  });
};

module.exports = { cacheMiddleware, invalidateCache };
