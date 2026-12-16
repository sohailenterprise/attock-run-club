const router = require('express').Router();
const { getAttockWeather, aiCoachRespond } = require('../controllers/publicController');
const { upload } = require('../middleware/upload');
const { cacheMiddleware } = require('../middleware/cache');

router.get('/weather', cacheMiddleware(900), getAttockWeather);
router.post('/ai-coach', aiCoachRespond);
router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided.' });
  }
  const folder = req.query.folder || 'misc';
  const url = `/uploads/${folder}/${req.file.filename}`;
  res.status(201).json({ url, filename: req.file.filename });
});

module.exports = router;
