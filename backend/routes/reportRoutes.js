const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAttendanceReport,
  getLeaveReport,
  getPayrollReport,
} = require('../controllers/reportController');
const { authenticateUser, requireAdmin } = require('../middleware/authMiddleware');

router.get('/dashboard', authenticateUser, requireAdmin, getDashboardStats);
router.get('/attendance', authenticateUser, requireAdmin, getAttendanceReport);
router.get('/leave', authenticateUser, requireAdmin, getLeaveReport);
router.get('/payroll', authenticateUser, requireAdmin, getPayrollReport);

module.exports = router;
