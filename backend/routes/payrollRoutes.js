const express = require('express');
const router = express.Router();
const {
  getMyPayroll,
  getAllPayroll,
  getPayrollById,
  createPayroll,
  updatePayroll,
} = require('../controllers/payrollController');
const { authenticateUser, requireAdmin } = require('../middleware/authMiddleware');

router.get('/me', authenticateUser, getMyPayroll);

router.get('/', authenticateUser, requireAdmin, getAllPayroll);
router.get('/:id', authenticateUser, getPayrollById);
router.post('/', authenticateUser, requireAdmin, createPayroll);
router.put('/:id', authenticateUser, requireAdmin, updatePayroll);

module.exports = router;
