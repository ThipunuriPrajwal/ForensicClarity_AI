const fs = require('fs');
const path = require('path');
const { query } = require('../config/database');
const { enhanceImage } = require('../services/aiService');

const ENHANCED_DIR = path.join(__dirname, '..', 'enhanced');
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const METHOD = 'Real-ESRGAN x4';
const SAFE_NAME = /^[a-zA-Z0-9._-]+$/;

function looksLikeImage(filePath) {
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(8);
  fs.readSync(fd, buf, 0, 8, 0);
  fs.closeSync(fd);
  const jpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  return jpg || png;
}

// Database problems must never crash the request or the server.
async function dbTry(sql, params) {
  try {
    return await query(sql, params);
  } catch (err) {
    console.error('DB error:', err.code || err.message);
    return null;
  }
}

async function enhance(req, res, next) {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ success: false, message: 'No image received. Choose a JPG or PNG file.' });
  }
  if (file.size === 0 || !looksLikeImage(file.path)) {
    fs.promises.unlink(file.path).catch(() => {});
    return res.status(400).json({ success: false, message: 'This file is empty or is not a valid JPG/PNG image.' });
  }

  const insert = await dbTry(
    'INSERT INTO enhancement_history (original_filename, original_path, enhancement_method, status) VALUES (?, ?, ?, ?)',
    [file.originalname.slice(0, 255), `uploads/${file.filename}`, METHOD, 'processing']
  );
  const id = insert ? insert.insertId : null;

  try {
    const outBase = path.parse(file.filename).name;
    const enhancedName = await enhanceImage(file.path, file.mimetype, ENHANCED_DIR, outBase);

    if (id) {
      await dbTry(
        'UPDATE enhancement_history SET enhanced_filename = ?, enhanced_path = ?, status = ? WHERE id = ?',
        [enhancedName, `enhanced/${enhancedName}`, 'completed', id]
      );
    }

    res.status(201).json({
      success: true,
      record: {
        id,
        originalFilename: file.originalname,
        enhancedFilename: enhancedName,
        method: METHOD,
        status: 'completed',
        createdAt: new Date().toISOString(),
        originalUrl: `/api/images/${file.filename}`,
        enhancedUrl: `/api/images/${enhancedName}`,
        downloadUrl: `/api/download/${enhancedName}`,
      },
      warning: id ? undefined : 'The result was not saved to history because the database is unavailable.',
    });
  } catch (err) {
    if (id) await dbTry('UPDATE enhancement_history SET status = ? WHERE id = ?', ['failed', id]);
    next(err);
  }
}

function resolveFile(name, dirs) {
  if (!SAFE_NAME.test(name) || name.startsWith('.')) return null;
  for (const dir of dirs) {
    const full = path.join(dir, name);
    if (path.dirname(full) === dir && fs.existsSync(full)) return full;
  }
  return null;
}

function sendImage(req, res) {
  const full = resolveFile(req.params.filename, [UPLOAD_DIR, ENHANCED_DIR]);
  if (!full) return res.status(404).json({ success: false, message: 'Image not found.' });
  res.set('X-Content-Type-Options', 'nosniff');
  res.sendFile(full);
}

function downloadImage(req, res) {
  const full = resolveFile(req.params.filename, [ENHANCED_DIR]);
  if (!full) return res.status(404).json({ success: false, message: 'Enhanced image not found.' });
  res.download(full, `forensicclarity-enhanced${path.extname(full)}`);
}

module.exports = { enhance, sendImage, downloadImage };
