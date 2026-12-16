const path = require('path');
const fs = require('fs');
const PhotoAlbum = require('../models/PhotoAlbum');
const Notification = require('../models/Notification');

const listAlbums = async (req, res, next) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const safeLimit = Math.min(Math.max(1, Number(limit) || 12), 50);
    const safePage = Math.max(1, Number(page) || 1);
    const skip = (safePage - 1) * safeLimit;

    const [albums, total] = await Promise.all([
      PhotoAlbum.find({}).sort({ date: -1 }).skip(skip).limit(safeLimit).lean(),
      PhotoAlbum.countDocuments({}),
    ]);

    res.status(200).json({
      albums,
      items: albums,
      page: safePage,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      total,
    });
  } catch (err) {
    next(err);
  }
};

const getAlbumBySlug = async (req, res, next) => {
  try {
    const album = await PhotoAlbum.findOne({ slug: req.params.slug });
    if (!album) return res.status(404).json({ error: 'Photo album not found.' });

    const { tab = 'bib', bib = '' } = req.query;
    let filteredPhotos = album.photos;

    if (tab === 'bib' && bib.trim()) {
      const needle = bib.trim().toLowerCase();
      filteredPhotos = album.photos.filter((p) =>
        p.bibNumbers.some((b) => b.toLowerCase().includes(needle))
      );
    } else if (tab === 'nobib') {
      filteredPhotos = album.photos.filter((p) => !p.hasBib || p.bibNumbers.length === 0);
    }

    res.status(200).json({
      album: {
        ...album.toObject(),
        photos: filteredPhotos,
      },
      totalPhotos: album.photos.length,
    });
  } catch (err) {
    next(err);
  }
};

const reportMissingPhoto = async (req, res, next) => {
  try {
    const { runnerName, email, bib, description } = req.body;
    if (!runnerName || !email || !bib) {
      return res.status(400).json({ error: 'Runner name, email, and BIB number are required.' });
    }
    const album = await PhotoAlbum.findById(req.params.albumId);
    if (!album) return res.status(404).json({ error: 'Photo album not found.' });
    album.missingReports.push({ runnerName, email, bib, description });
    await album.save();
    await Notification.create({
      title: 'Missing Photo Report',
      message: `${runnerName} reported a missing photo for BIB ${bib}.`,
      type: 'photo',
      targetTab: 'photos',
    }).catch(() => {});
    res.status(201).json({
      message: 'Missing photo report submitted. Our Attock media team will check RAW shots.',
    });
  } catch (err) {
    next(err);
  }
};

const toggleAlbumFree = async (req, res, next) => {
  try {
    const album = await PhotoAlbum.findById(req.params.albumId);
    if (!album) return res.status(404).json({ error: 'Photo album not found.' });
    album.isFree = !album.isFree;
    await album.save();
    res.status(200).json({ album });
  } catch (err) {
    next(err);
  }
};

const addPhotoToAlbum = async (req, res, next) => {
  try {
    const { url, bibNumbers, hasBib, pricePKR } = req.body;
    if (!url) return res.status(400).json({ error: 'Photo url is required.' });
    const album = await PhotoAlbum.findById(req.params.albumId);
    if (!album) return res.status(404).json({ error: 'Photo album not found.' });

    const bibs = Array.isArray(bibNumbers)
      ? bibNumbers
      : String(bibNumbers || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    album.photos.push({
      url,
      watermarkedUrl: url,
      bibNumbers: bibs,
      hasBib: hasBib !== undefined ? Boolean(hasBib) : bibs.length > 0,
      pricePKR: Number(pricePKR) || album.pricePKR || 350,
    });
    await album.save();
    res.status(201).json({ album });
  } catch (err) {
    next(err);
  }
};

const downloadPhoto = async (req, res, next) => {
  try {
    const album = await PhotoAlbum.findById(req.params.albumId);
    if (!album) return res.status(404).json({ error: 'Photo album not found.' });
    const photo = album.photos.id(req.params.photoId);
    if (!photo) return res.status(404).json({ error: 'Photo not found.' });

    const photoUrl = photo.url;
    if (photoUrl.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '..', '..', photoUrl);
      if (fs.existsSync(filePath)) {
        return res.download(filePath, `arc-photo-${photo._id}${path.extname(filePath) || '.jpg'}`);
      }
    }

    const upstream = await fetch(photoUrl);
    if (!upstream.ok) {
      return res.status(502).json({ error: 'Failed to fetch photo for download.' });
    }
    const contentType = upstream.headers.get('content-type') || 'image/jpeg';
    const ext = contentType.includes('png') ? 'png' : 'jpg';
    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="arc-photo-${photo._id}.${ext}"`);
    return res.send(buffer);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listAlbums,
  getAlbumBySlug,
  reportMissingPhoto,
  toggleAlbumFree,
  addPhotoToAlbum,
  downloadPhoto,
};
