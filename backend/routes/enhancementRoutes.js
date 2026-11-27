const router = require('express').Router();
const { upload } = require('../middleware/uploadMiddleware');
const { enhance, sendImage, downloadImage } = require('../controllers/enhancementController');

router.post('/enhance', upload, enhance);
router.get('/images/:filename', sendImage);
router.get('/download/:filename', downloadImage);

module.exports = router;
