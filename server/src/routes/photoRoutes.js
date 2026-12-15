const router = require('express').Router();
const {
  listAlbums,
  getAlbumBySlug,
  reportMissingPhoto,
  toggleAlbumFree,
  addPhotoToAlbum,
  downloadPhoto,
} = require('../controllers/photoController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', listAlbums);
router.get('/:slug', getAlbumBySlug);
router.get('/:albumId/download/:photoId', downloadPhoto);
router.post('/:albumId/report-missing', reportMissingPhoto);
router.patch('/:albumId/toggle-free', authenticate, requireRole('admin', 'organizer'), toggleAlbumFree);
router.post('/:albumId/photos', authenticate, requireRole('admin', 'organizer'), addPhotoToAlbum);

module.exports = router;
