const pool = require('../config/db');
const bcrypt = require('bcryptjs');

class UserModel {
  static async create({ name, email, password, role = 'user' }) {
    const password_hash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, password_hash, role]
    );
    return rows[0];
  }

  static async findByEmail(email) {
    const { rows } = await pool.query(
      `SELECT id, name, email, password_hash, role, created_at, updated_at
       FROM users WHERE email = $1`,
      [email]
    );
    return rows[0] || null;
  }

  static async findById(id) {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, created_at, updated_at
       FROM users WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  static async findAll({ limit = 20, offset = 0 } = {}) {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, created_at, updated_at
       FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    const { rows: count } = await pool.query('SELECT COUNT(*) FROM users');
    return { users: rows, total: parseInt(count[0].count) };
  }

  static async verifyPassword(plain, hash) {
    return bcrypt.compare(plain, hash);
  }

  static async emailExists(email) {
    const { rows } = await pool.query(
      'SELECT 1 FROM users WHERE email = $1',
      [email]
    );
    return rows.length > 0;
  }
}

module.exports = UserModel;
