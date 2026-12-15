const WeeklyRun = require('../models/WeeklyRun');
const Adventure = require('../models/Adventure');
const BlogPost = require('../models/BlogPost');
const { generateLocalAiSummary } = require('../utils/helpers');

const listWeeklyRuns = async (_req, res, next) => {
  try {
    const runs = await WeeklyRun.find({}).sort({ createdAt: 1 });
    res.status(200).json({ runs });
  } catch (err) {
    next(err);
  }
};

const getWeeklyRunBySlug = async (req, res, next) => {
  try {
    const run = await WeeklyRun.findOne({ slug: req.params.slug });
    if (!run) return res.status(404).json({ error: 'Weekly run not found.' });
    res.status(200).json({ run });
  } catch (err) {
    next(err);
  }
};

const createWeeklyRun = async (req, res, next) => {
  try {
    const run = await WeeklyRun.create(req.body);
    res.status(201).json({ run });
  } catch (err) {
    next(err);
  }
};

const deleteWeeklyRun = async (req, res, next) => {
  try {
    const deleted = await WeeklyRun.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Weekly run not found.' });
    res.status(200).json({ message: 'Weekly run deleted.' });
  } catch (err) {
    next(err);
  }
};

const listAdventures = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const adventures = await Adventure.find(filter).sort({ date: 1 });
    res.status(200).json({ adventures });
  } catch (err) {
    next(err);
  }
};

const getAdventureBySlug = async (req, res, next) => {
  try {
    const adventure = await Adventure.findOne({ slug: req.params.slug });
    if (!adventure) return res.status(404).json({ error: 'Adventure not found.' });
    res.status(200).json({ adventure });
  } catch (err) {
    next(err);
  }
};

const listBlogPosts = async (_req, res, next) => {
  try {
    const posts = await BlogPost.find({}).sort({ isPinned: -1, createdAt: -1 });
    res.status(200).json({ posts });
  } catch (err) {
    next(err);
  }
};

const createBlogPost = async (req, res, next) => {
  try {
    const { title, excerpt, content, category, isPinned, coverImage } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required.' });
    }
    const slug = `${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;
    const post = await BlogPost.create({
      slug,
      title,
      excerpt: excerpt || content.slice(0, 140),
      content,
      category: category || 'Community',
      authorName: req.user ? req.user.name : 'ARC Runner',
      isPinned: Boolean(isPinned),
      coverImage: coverImage || '',
      aiSummary: generateLocalAiSummary(title, content),
    });
    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
};

const togglePinBlogPost = async (req, res, next) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found.' });
    post.isPinned = !post.isPinned;
    await post.save();
    res.status(200).json({ post });
  } catch (err) {
    next(err);
  }
};

const summarizeBlogPost = async (req, res, next) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found.' });
    const summary = post.aiSummary || generateLocalAiSummary(post.title, post.content);
    post.aiSummary = summary;
    await post.save();
    res.status(200).json({ summary });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listWeeklyRuns,
  getWeeklyRunBySlug,
  createWeeklyRun,
  deleteWeeklyRun,
  listAdventures,
  getAdventureBySlug,
  listBlogPosts,
  createBlogPost,
  togglePinBlogPost,
  summarizeBlogPost,
};
