function notFound(req, res) {
  res.status(404).json({ success: false, message: 'Resource not found.' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.status ? err.message : 'Something went wrong on the server.';

  if (err.code === 'LIMIT_FILE_SIZE') {
    status = 413;
    message = `Image is too large. Maximum size is ${process.env.MAX_FILE_MB || 10} MB.`;
  } else if (err.name === 'MulterError') {
    status = 400;
    message = 'Upload failed. Send one image in the "image" field.';
  }

  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, message });
}

module.exports = { notFound, errorHandler };
