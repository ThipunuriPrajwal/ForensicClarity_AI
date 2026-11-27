const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png' };
const maxBytes = () => (parseInt(process.env.MAX_FILE_MB, 10) || 10) * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  // Server-generated name: the client's filename is never used on disk.
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXT[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: maxBytes(), files: 1 },
  fileFilter: (req, file, cb) => {
    if (!EXT[file.mimetype]) {
      const e = new Error('Unsupported file type. Upload a JPG, JPEG or PNG image.');
      e.status = 400;
      return cb(e);
    }
    cb(null, true);
  },
}).single('image');

module.exports = { upload, UPLOAD_DIR };
