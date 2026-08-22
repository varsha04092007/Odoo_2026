const express = require('express');
const router = express.Router();
const {
  createLeave,
  getMyLeaves,
  cancelLeave,
  getAllLeaves,
  approveLeave,
  rejectLeave,
} = require('../controllers/leaveController');
const { authenticateUser, requireAdmin } = require('../middleware/authMiddleware');

router.post('/', authenticateUser, createLeave);
router.get('/me', authenticateUser, getMyLeaves);
router.delete('/:id', authenticateUser, cancelLeave);

router.get('/', authenticateUser, requireAdmin, getAllLeaves);
router.put('/:id/approve', authenticateUser, requireAdmin, approveLeave);
router.put('/:id/reject', authenticateUser, requireAdmin, rejectLeave);

module.exports = router;
