const express = require('express');
const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  getSalesReps
} = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate, schemas } = require('../middleware/validation');
const { roles } = require('../config/config');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Admin only routes
router.post('/', authorize(roles.ADMIN), validate(schemas.register), createUser);
router.get('/', authorize(roles.ADMIN), getUsers);
router.get('/sales-reps', authorize(roles.ADMIN, roles.MANAGER), getSalesReps);
router.get('/:id', authorize(roles.ADMIN), getUserById);
router.patch('/:id', authorize(roles.ADMIN), updateUser);

module.exports = router;