const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const { pipeline } = require('stream/promises');

const aiUrl = () => process.env.PYTHON_AI_URL || 'http://127.0.0.1:8000';

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

async function checkHealth() {
  try {
    await axios.get(`${aiUrl()}/health`, { timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

// Sends the image to FastAPI, then copies the result into backend/enhanced.
async function enhanceImage(filePath, mimeType, outDir, outBase) {
  const form = new FormData();
  form.append('file', fs.createReadStream(filePath), {
    filename: path.basename(filePath),
    contentType: mimeType,
  });

  let data;
  try {
    const res = await axios.post(`${aiUrl()}/api/enhance`, form, {
      headers: form.getHeaders(),
      timeout: 10 * 60 * 1000,
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });
    data = res.data || {};
  } catch (err) {
    if (!err.response) {
      throw httpError(503, 'The AI service is not reachable. Start it and try again.');
    }
    console.error('AI service error:', err.response.status, JSON.stringify(err.response.data));
    throw httpError(502, 'The AI service could not process this image.');
  }

  const base = (p) => (p ? path.basename(String(p)) : null);
  const remoteName =
    data.enhanced_filename || data.filename || data.output_filename ||
    base(data.output_path) || base(data.enhanced_path);

  if (!remoteName) {
    console.error('Unexpected AI response:', JSON.stringify(data));
    throw httpError(502, 'The AI service returned no enhanced image.');
  }

  const ext = path.extname(remoteName) || '.png';
  const destName = `${outBase}_enhanced${ext}`;
  const dest = path.join(outDir, destName);

  try {
    const img = await axios.get(`${aiUrl()}/api/result/${encodeURIComponent(remoteName)}`, {
      responseType: 'stream',
      timeout: 60000,
    });
    await pipeline(img.data, fs.createWriteStream(dest));
  } catch {
    fs.promises.unlink(dest).catch(() => {});
    throw httpError(502, 'The enhanced image could not be retrieved from the AI service.');
  }
  return destName;
}

module.exports = { checkHealth, enhanceImage };
