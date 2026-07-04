const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');

/**
 * Verifies the JWT sent in the Authorization header (Bearer token).
 * Attaches the decoded payload { id, role, name, phone } to req.user
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authentication token missing.'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return next(new ApiError(401, 'Invalid or expired token.'));
  }
};

/**
 * Restricts a route to specific roles.
 * Usage: authorize('admin')
 */
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission to perform this action.'));
  }
  next();
};

module.exports = { authenticate, authorize };
