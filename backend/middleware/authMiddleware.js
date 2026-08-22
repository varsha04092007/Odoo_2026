const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Employee = require('../models/Employee');

const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkey123');

    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists.' });
    }

    if (!user.emailVerified) {
      return res.status(403).json({ message: 'Please verify your email before accessing the application.' });
    }

    const employee = await Employee.findOne({ userId: user._id });

    req.user = user;
    req.employee = employee;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'HR/Admin') {
    return res.status(403).json({ message: 'Access denied. HR/Admin privilege required.' });
  }
  next();
};

const requireEmployee = (req, res, next) => {
  if (!req.user) {
    return res.status(403).json({ message: 'Access denied.' });
  }
  next();
};

module.exports = {
  authenticateUser,
  requireAdmin,
  requireEmployee,
};
