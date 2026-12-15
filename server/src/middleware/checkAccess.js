const ApiKey = require('../models/ApiKey');

const checkApiKeyAccess = async (req, res, next) => {
  try {
    const keyValue = req.headers['x-api-key'] || req.query.apiKey;
    if (!keyValue) {
      return res.status(401).json({
        error: 'Missing x-api-key header. Configure your API key in /settings.',
      });
    }

    const apiKey = await ApiKey.findOne({ keyValue });
    if (!apiKey || apiKey.status !== 'active') {
      return res.status(401).json({
        error: 'Invalid or revoked x-api-key.',
      });
    }

    if (apiKey.creditsUsed >= apiKey.creditsLimit) {
      return res.status(429).json({
        error: `API credit limit exhausted (${apiKey.creditsUsed}/${apiKey.creditsLimit}). Upgrade or reset credits in /admin.`,
      });
    }

    const updated = await ApiKey.findOneAndUpdate(
      { _id: apiKey._id, status: 'active', creditsUsed: { $lt: apiKey.creditsLimit } },
      { $inc: { creditsUsed: 1 } },
      { new: true }
    );

    if (!updated) {
      return res.status(429).json({
        error: 'API credit limit exhausted.',
      });
    }

    req.apiKey = updated;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = checkApiKeyAccess;
