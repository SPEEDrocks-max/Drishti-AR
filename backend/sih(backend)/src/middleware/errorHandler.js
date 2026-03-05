export default function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  const details = process.env.NODE_ENV !== 'production' ? err.stack : undefined;
  res.status(status).json({ success: false, message, details });
}

