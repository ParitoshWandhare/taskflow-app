const jwt = require('jsonwebtoken');
const { sendError } = require('../utils/response');
const UserModel = require('../models/user.model');

/**
 * Verifies Bearer JWT and attaches req.user.
 */
const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 401, 'Authentication token missing');
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await UserModel.findById(decoded.id);
    if (!user) return sendError(res, 401, 'User no longer exists');
    req.user = user;
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError'
      ? 'Token has expired'
      : 'Invalid token';
    return sendError(res, 401, message);
  }
};

/**
 * Restricts route to specified roles.
 * Usage: authorize('admin') or authorize('admin', 'user')
 */
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return sendError(res, 403, 'You do not have permission to perform this action');
  }
  next();
};

module.exports = { authenticate, authorize };
