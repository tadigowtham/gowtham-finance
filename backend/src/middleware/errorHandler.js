const ApiError = require('../utils/ApiError');

// Handles unknown routes
const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
};

// Central error handler - must be registered last
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details || null;

  // Postgres unique violation
  if (err.code === '23505') {
    statusCode = 409;
    message = 'A record with this value already exists (duplicate entry).';
  }

  // Postgres foreign key violation
  if (err.code === '23503') {
    statusCode = 400;
    message = 'Referenced record does not exist.';
  }

  // Postgres check constraint violation
  if (err.code === '23514') {
    statusCode = 400;
    message = 'Value violates a database constraint.';
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    details,
  });
};

module.exports = { notFound, errorHandler };
