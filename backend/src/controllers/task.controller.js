const TaskModel = require('../models/task.model');
const { sendSuccess, sendError } = require('../utils/response');

const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, parseInt(query.limit) || 20);
  return { limit, offset: (page - 1) * limit, page };
};

/**
 * GET /api/v1/tasks
 */
const getTasks = async (req, res, next) => {
  try {
    const { limit, offset, page } = parsePagination(req.query);
    const { status, priority } = req.query;
    const { id: user_id, role } = req.user;

    const { tasks, total } = await TaskModel.findMany({ user_id, role, status, priority, limit, offset });

    return sendSuccess(res, 200, 'Tasks retrieved', {
      tasks,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/tasks/stats
 */
const getStats = async (req, res, next) => {
  try {
    const stats = await TaskModel.getStats(req.user.id, req.user.role);
    return sendSuccess(res, 200, 'Task statistics', { stats });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/tasks/:id
 */
const getTask = async (req, res, next) => {
  try {
    const task = await TaskModel.findById(req.params.id);
    if (!task) return sendError(res, 404, 'Task not found');

    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return sendError(res, 403, 'Access denied');
    }

    return sendSuccess(res, 200, 'Task retrieved', { task });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority } = req.body;
    const task = await TaskModel.create({ title, description, status, priority, user_id: req.user.id });
    return sendSuccess(res, 201, 'Task created', { task });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await TaskModel.findById(id);
    if (!existing) return sendError(res, 404, 'Task not found');

    if (req.user.role !== 'admin' && existing.user_id !== req.user.id) {
      return sendError(res, 403, 'Access denied');
    }

    const updated = await TaskModel.update(id, req.body);
    return sendSuccess(res, 200, 'Task updated', { task: updated });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/v1/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await TaskModel.findById(id);
    if (!existing) return sendError(res, 404, 'Task not found');

    if (req.user.role !== 'admin' && existing.user_id !== req.user.id) {
      return sendError(res, 403, 'Access denied');
    }

    await TaskModel.delete(id);
    return sendSuccess(res, 200, 'Task deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { getTasks, getTask, getStats, createTask, updateTask, deleteTask };
