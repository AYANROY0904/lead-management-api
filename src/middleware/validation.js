const Joi = require('joi');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        status: 'error',
        message: error.details[0].message
      });
    }
    next();
  };
};

const schemas = {
  register: Joi.object({
    name: Joi.string().trim().min(2).max(50).required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('manager', 'sales_rep').required()
  }),

  login: Joi.object({
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().required()
  }),

  createLead: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().email().lowercase().required(),
    phone: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/).required(),
    company: Joi.string().trim().max(100).optional(),
    source: Joi.string().trim().max(50).optional(),
    notes: Joi.string().max(1000).optional(),
    assignedTo: Joi.string().hex().length(24).optional()
  }),

  updateLead: Joi.object({
    name: Joi.string().trim().min(2).max(100).optional(),
    email: Joi.string().email().lowercase().optional(),
    phone: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/).optional(),
    company: Joi.string().trim().max(100).optional(),
    status: Joi.string().valid('new', 'contacted', 'qualified', 'engaged', 'disposed').optional(),
    source: Joi.string().trim().max(50).optional(),
    notes: Joi.string().max(1000).optional(),
    assignedTo: Joi.string().hex().length(24).allow(null).optional()
  }),

  salesRepUpdateLead: Joi.object({
    status: Joi.string().valid('engaged', 'disposed').optional(),
    notes: Joi.string().max(1000).optional()
  })
};

module.exports = {
  validate,
  schemas
};