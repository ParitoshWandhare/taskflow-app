const pool = require('../config/db');

class TaskModel {
  static async create({ title, description, status = 'pending', priority = 'medium', user_id }) {
    const { rows } = await pool.query(
      `INSERT INTO tasks (title, description, status, priority, user_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, description, status, priority, user_id]
    );
    return rows[0];
  }

  static async findById(id) {
    const { rows } = await pool.query(
      `SELECT t.*, u.name AS owner_name, u.email AS owner_email
       FROM tasks t JOIN users u ON t.user_id = u.id
       WHERE t.id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Returns tasks visible to the caller.
   * Admins see all; regular users see only their own.
   */
  static async findMany({ user_id, role, status, priority, limit = 20, offset = 0 }) {
    const params = [];
    const conditions = [];

    if (role !== 'admin') {
      params.push(user_id);
      conditions.push(`t.user_id = $${params.length}`);
    }

    if (status) {
      params.push(status);
      conditions.push(`t.status = $${params.length}`);
    }

    if (priority) {
      params.push(priority);
      conditions.push(`t.priority = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    params.push(limit, offset);
    const { rows } = await pool.query(
      `SELECT t.*, u.name AS owner_name, u.email AS owner_email
       FROM tasks t JOIN users u ON t.user_id = u.id
       ${where}
       ORDER BY t.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    // Count query (without limit/offset)
    const countParams = params.slice(0, -2);
    const { rows: countRows } = await pool.query(
      `SELECT COUNT(*) FROM tasks t ${where}`,
      countParams
    );

    return { tasks: rows, total: parseInt(countRows[0].count) };
  }

  static async update(id, { title, description, status, priority }) {
    const fields = [];
    const params = [];

    if (title !== undefined)       { params.push(title);       fields.push(`title = $${params.length}`); }
    if (description !== undefined) { params.push(description); fields.push(`description = $${params.length}`); }
    if (status !== undefined)      { params.push(status);      fields.push(`status = $${params.length}`); }
    if (priority !== undefined)    { params.push(priority);    fields.push(`priority = $${params.length}`); }

    if (!fields.length) return null;

    params.push(id);
    const { rows } = await pool.query(
      `UPDATE tasks SET ${fields.join(', ')}
       WHERE id = $${params.length}
       RETURNING *`,
      params
    );
    return rows[0] || null;
  }

  static async delete(id) {
    const { rowCount } = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    return rowCount > 0;
  }

  static async belongsToUser(taskId, userId) {
    const { rows } = await pool.query(
      'SELECT 1 FROM tasks WHERE id = $1 AND user_id = $2',
      [taskId, userId]
    );
    return rows.length > 0;
  }

  static async getStats(user_id, role) {
    const condition = role !== 'admin' ? `WHERE user_id = '${user_id}'` : '';
    const { rows } = await pool.query(
      `SELECT status, COUNT(*) as count FROM tasks ${condition} GROUP BY status`
    );
    const stats = { pending: 0, in_progress: 0, completed: 0, total: 0 };
    rows.forEach(r => {
      stats[r.status] = parseInt(r.count);
      stats.total += parseInt(r.count);
    });
    return stats;
  }
}

module.exports = TaskModel;
