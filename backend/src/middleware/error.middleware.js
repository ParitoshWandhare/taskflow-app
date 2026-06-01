const logger = require('../utils/logger');
const { sendError } = require('../utils/response');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  logger.error(`${req.method} ${req.originalUrl} — ${err.message}`, err);

  // PostgreSQL unique violation
  if (err.code === '23505') {
    return sendError(res, 409, 'A record with this value already exists');
  }

  // PostgreSQL foreign key violation
  if (err.code === '23503') {
    return sendError(res, 400, 'Referenced record does not exist');
  }

  // JWT errors (should normally be caught in middleware, but just in case)
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, 401, 'Invalid token');
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = statusCode < 500 ? err.message : 'Internal server error';

  return sendError(res, statusCode, message, err.stack);
};

const notFound = (req, res) => {
  return sendError(res, 404, `Route ${req.method} ${req.originalUrl} not found`);
};

module.exports = { errorHandler, notFound };
