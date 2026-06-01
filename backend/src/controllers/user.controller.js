const UserModel = require('../models/user.model');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * GET /api/v1/users  (admin only)
 */
const getUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const offset = (page - 1) * limit;

    const { users, total } = await UserModel.findAll({ limit, offset });
    return sendSuccess(res, 200, 'Users retrieved', {
      users,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/users/:id  (admin only)
 */
const getUser = async (req, res, next) => {
  try {
    const user = await UserModel.findById(req.params.id);
    if (!user) return sendError(res, 404, 'User not found');
    return sendSuccess(res, 200, 'User retrieved', { user });
  } catch (err) {
    next(err);
  }
};

module.exports = { getUsers, getUser };
