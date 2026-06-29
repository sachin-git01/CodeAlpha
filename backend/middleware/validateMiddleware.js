const requireFields = (fields) => (req, res, next) => {
  const missing = fields.filter((field) => !String(req.body[field] || '').trim());
  if (missing.length) {
    res.status(400);
    return next(new Error(`Missing required field(s): ${missing.join(', ')}`));
  }
  next();
};

module.exports = { requireFields };
