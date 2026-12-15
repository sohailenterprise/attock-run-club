const Result = require('../models/Result');
const { timeToSeconds, formatGap } = require('../utils/helpers');

const getEventResults = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { category, q, page = 1 } = req.query;
    const requestedLimit = Number(req.query.limit) || 20;
    const maxAllowed = req.apiKey ? req.apiKey.maxRows : 20;
    const effectiveLimit = Math.min(Math.max(1, requestedLimit), maxAllowed);

    const filter = { eventId };
    if (category && category !== 'All') filter.category = category;
    if (q) {
      const regex = new RegExp(String(q).trim(), 'i');
      filter.$or = [{ bib: regex }, { runnerName: regex }];
    }

    const skip = (Math.max(1, Number(page)) - 1) * effectiveLimit;
    const [results, total] = await Promise.all([
      Result.find(filter).sort({ position: 1 }).skip(skip).limit(effectiveLimit),
      Result.countDocuments(filter),
    ]);

    res.status(200).json({
      results,
      total,
      page: Number(page),
      limitApplied: effectiveLimit,
      maxRowsCap: maxAllowed,
      creditsRemaining: req.apiKey ? req.apiKey.creditsLimit - req.apiKey.creditsUsed : null,
    });
  } catch (err) {
    next(err);
  }
};

const getEventPodiums = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { category = '10 Km' } = req.query;
    const [men, women] = await Promise.all([
      Result.find({ eventId, category, gender: 'Male', status: 'Finished' })
        .sort({ position: 1 })
        .limit(3),
      Result.find({ eventId, category, gender: 'Female', status: 'Finished' })
        .sort({ position: 1 })
        .limit(3),
    ]);
    res.status(200).json({ category, men, women });
  } catch (err) {
    next(err);
  }
};

const autocompleteResults = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { q = '' } = req.query;
    if (!q.trim()) return res.status(200).json({ suggestions: [] });
    const regex = new RegExp(q.trim(), 'i');
    const suggestions = await Result.find({
      eventId,
      $or: [{ bib: regex }, { runnerName: regex }],
    })
      .select('bib runnerName category chipTime position')
      .limit(8);
    res.status(200).json({ suggestions });
  } catch (err) {
    next(err);
  }
};

const addResult = async (req, res, next) => {
  try {
    const { eventId, bib, runnerName, gender, category, chipTime, startTime, finishTime, status } =
      req.body;
    if (!eventId || !bib || !runnerName || !gender || !category || !chipTime) {
      return res.status(400).json({ error: 'All result fields are required.' });
    }
    const chipSeconds = timeToSeconds(chipTime);
    const existing = await Result.find({ eventId, category }).sort({ chipSeconds: 1 });
    const leaderSeconds = existing.length > 0 ? Math.min(existing[0].chipSeconds, chipSeconds) : chipSeconds;

    const created = await Result.create({
      eventId,
      bib,
      runnerName,
      gender,
      category,
      position: existing.length + 1,
      chipTime,
      chipSeconds,
      gap: formatGap(chipSeconds - leaderSeconds),
      startTime: startTime || '06:30:00',
      finishTime: finishTime || chipTime,
      status: status || 'Finished',
    });

    // Recompute positions & gaps for that category
    const allInCat = await Result.find({ eventId, category }).sort({ chipSeconds: 1 });
    const fastest = allInCat[0]?.chipSeconds || chipSeconds;
    await Promise.all(
      allInCat.map((r, idx) =>
        Result.findByIdAndUpdate(r._id, {
          position: idx + 1,
          gap: formatGap(r.chipSeconds - fastest),
        })
      )
    );

    res.status(201).json({ result: created });
  } catch (err) {
    next(err);
  }
};

module.exports = { getEventResults, getEventPodiums, autocompleteResults, addResult };
