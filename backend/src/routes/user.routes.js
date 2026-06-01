const router = require('express').Router();
const { getUsers, getUser } = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { uuidParam, validate } = require('../middleware/validate.middleware');

// All user admin routes: must be authenticated and admin
router.use(authenticate, authorize('admin'));

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Admin user management
 */

/**
 * @swagger
 * /users:
 *   get:
 *     summary: List all users (admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Paginated users list
 *       403:
 *         description: Forbidden
 */
router.get('/', getUsers);

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get user by ID (admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: User object
 *       404:
 *         description: Not found
 */
router.get('/:id', uuidParam, validate, getUser);

module.exports = router;
