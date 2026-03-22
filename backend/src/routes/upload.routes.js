/**
 * @file routes/upload.routes.js
 */
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const AppError = require('../utils/AppError');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new AppError('Only images allowed', 400));
    cb(null, true);
  },
});

router.use(protect);

// Upload single image
router.post('/image', upload.single('image'), async (req, res, next) => {
  if (!req.file) return next(new AppError('No image provided', 400));
  const { folder = 'ecommerce/misc' } = req.body;

  const b64 = Buffer.from(req.file.buffer).toString('base64');
  const dataURI = `data:${req.file.mimetype};base64,${b64}`;

  const result = await cloudinary.uploader.upload(dataURI, {
    folder,
    transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
  });

  res.json({ success: true, image: { public_id: result.public_id, url: result.secure_url } });
});

// Upload multiple images (up to 5)
router.post('/images', upload.array('images', 5), async (req, res, next) => {
  if (!req.files?.length) return next(new AppError('No images provided', 400));
  const { folder = 'ecommerce/products' } = req.body;

  const uploads = await Promise.all(req.files.map(file => {
    const b64 = Buffer.from(file.buffer).toString('base64');
    const dataURI = `data:${file.mimetype};base64,${b64}`;
    return cloudinary.uploader.upload(dataURI, {
      folder,
      transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
    });
  }));

  res.json({
    success: true,
    images: uploads.map(r => ({ public_id: r.public_id, url: r.secure_url })),
  });
});

// Delete image
router.delete('/image', async (req, res, next) => {
  const { public_id } = req.body;
  if (!public_id) return next(new AppError('public_id required', 400));
  await cloudinary.uploader.destroy(public_id);
  res.json({ success: true, message: 'Image deleted' });
});

module.exports = router;
