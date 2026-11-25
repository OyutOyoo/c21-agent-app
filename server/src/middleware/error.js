import mongoose from 'mongoose';

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

export function notFound(_req, res) {
  res.status(404).json({ error: 'Oldsongui' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: 'Medeelel buruu', details: Object.values(err.errors).map((e) => e.message) });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Buruu ${err.path}` });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Davhardsan utga', fields: Object.keys(err.keyValue || {}) });
  }
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Serveriin aldaa' });
}
