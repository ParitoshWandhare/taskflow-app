const jwt = require('jsonwebtoken');
const UserModel = require('../models/user.model');
const { sendSuccess, sendError } = require('../utils/response');

const signToken = (user) =>
  jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

/**
 * POST /api/v1/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return sendError(res, 422, 'name, email, and password are required');
    }

    const exists = await UserModel.emailExists(email);
    if (exists) return sendError(res, 409, 'Email is already registered');

    const user = await UserModel.create({ name, email, password, role });
    const token = signToken(user);

    return sendSuccess(res, 201, 'Account created successfully', { token, user });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await UserModel.findByEmail(email);
    if (!user) return sendError(res, 401, 'Invalid email or password');

    const valid = await UserModel.verifyPassword(password, user.password_hash);
    if (!valid) return sendError(res, 401, 'Invalid email or password');

    const { password_hash, ...safeUser } = user;
    const token = signToken(safeUser);

    return sendSuccess(res, 200, 'Login successful', { token, user: safeUser });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/auth/me
 */
const me = async (req, res) => {
  return sendSuccess(res, 200, 'Current user', { user: req.user });
};

module.exports = { register, login, me };
