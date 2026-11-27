const { query } = require('../config/database');

function formatRecord(r) {
  return {
    id: r.id,
    originalFilename: r.original_filename,
    enhancedFilename: r.enhanced_filename,
    method: r.enhancement_method,
    status: r.status,
    createdAt: r.created_at,
    originalUrl: r.original_path ? `/api/images/${r.original_path.split('/').pop()}` : null,
    enhancedUrl: r.enhanced_filename ? `/api/images/${r.enhanced_filename}` : null,
    downloadUrl: r.enhanced_filename ? `/api/download/${r.enhanced_filename}` : null,
  };
}

const dbDown = (res, err) => {
  console.error('DB error:', err.code || err.message);
  res.status(503).json({ success: false, message: 'The database is unavailable.' });
};

async function getHistory(req, res) {
  try {
    const rows = await query('SELECT * FROM enhancement_history ORDER BY created_at DESC, id DESC LIMIT 200');
    res.json({ success: true, records: rows.map(formatRecord) });
  } catch (err) {
    dbDown(res, err);
  }
}

async function getRecord(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ success: false, message: 'Invalid record id.' });
  }
  try {
    const rows = await query('SELECT * FROM enhancement_history WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Record not found.' });
    res.json({ success: true, record: formatRecord(rows[0]) });
  } catch (err) {
    dbDown(res, err);
  }
}

async function getStats(req, res) {
  try {
    const [s] = await query(
      `SELECT COUNT(*) AS uploaded,
              SUM(status = 'completed') AS enhanced,
              SUM(status = 'failed') AS failed
         FROM enhancement_history`
    );
    const recent = await query('SELECT * FROM enhancement_history ORDER BY created_at DESC, id DESC LIMIT 5');
    res.json({
      success: true,
      stats: { uploaded: Number(s.uploaded) || 0, enhanced: Number(s.enhanced) || 0, failed: Number(s.failed) || 0 },
      recent: recent.map(formatRecord),
    });
  } catch (err) {
    dbDown(res, err);
  }
}

module.exports = { getHistory, getRecord, getStats, formatRecord };
