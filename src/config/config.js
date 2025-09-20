module.exports = {
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRE || '7d'
  },
  bcrypt: {
    rounds: parseInt(process.env.BCRYPT_ROUNDS) || 12
  },
  roles: {
    ADMIN: 'admin',
    MANAGER: 'manager',
    SALES_REP: 'sales_rep'
  },
  leadStatus: {
    NEW: 'new',
    CONTACTED: 'contacted',
    QUALIFIED: 'qualified',
    ENGAGED: 'engaged',
    DISPOSED: 'disposed'
  }
};