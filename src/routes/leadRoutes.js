const express = require('express');
const {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  assignLead,
  getLeadStats
} = require('../controllers/leadController');
const { authenticate } = require('../middleware/auth');
const { authorize, checkLeadAccess } = require('../middleware/rbac');
const { validate, schemas } = require('../middleware/validation');
const { roles } = require('../config/config');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Lead management routes
router.post('/', authorize(roles.ADMIN, roles.MANAGER), validate(schemas.createLead), createLead);
router.get('/', getLeads); // All authenticated users can view leads (with role-based filtering)
router.get('/stats', getLeadStats);
router.get('/:id', checkLeadAccess, getLeadById);

// Update lead - different validation for sales reps
router.patch('/:id', checkLeadAccess, (req, res, next) => {
  const schema = req.user.role === roles.SALES_REP ? schemas.salesRepUpdateLead : schemas.updateLead;
  validate(schema)(req, res, next);
}, updateLead);

router.delete('/:id', authorize(roles.ADMIN, roles.MANAGER), deleteLead);
router.patch('/:id/assign', authorize(roles.ADMIN, roles.MANAGER), assignLead);

module.exports = router;