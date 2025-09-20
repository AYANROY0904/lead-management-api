const { roles } = require('../config/config');

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Not authenticated'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to access this resource'
      });
    }

    next();
  };
};

const checkLeadAccess = (req, res, next) => {
  const { role } = req.user;
  const leadId = req.params.id;

  // Admin and Manager have full access
  if (role === roles.ADMIN || role === roles.MANAGER) {
    return next();
  }

  // Sales rep can only access assigned leads
  if (role === roles.SALES_REP) {
    req.checkAssignment = true; // Flag to check assignment in controller
    return next();
  }

  return res.status(403).json({
    status: 'error',
    message: 'Not authorized to access this resource'
  });
};

module.exports = {
  authorize,
  checkLeadAccess
};