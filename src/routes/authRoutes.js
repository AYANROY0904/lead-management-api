const express = require('express');
const { login, getProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

const router = express.Router();

router.post('/login', validate(schemas.login), login);
router.get('/profile', authenticate, getProfile);

module.exports = router;