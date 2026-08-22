const express = require('express');
const router = express.Router();
const {
  checkIn,
  checkOut,
  getMyAttendance,
  getAllAttendance,
  updateAttendance,
} = require('../controllers/attendanceController');
const { authenticateUser, requireAdmin } = require('../middleware/authMiddleware');

router.post('/check-in', authenticateUser, checkIn);
router.post('/check-out', authenticateUser, checkOut);
router.get('/me', authenticateUser, getMyAttendance);

router.get('/', authenticateUser, requireAdmin, getAllAttendance);
router.put('/:id', authenticateUser, requireAdmin, updateAttendance);

module.exports = router;
