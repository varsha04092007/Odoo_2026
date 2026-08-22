const express = require('express');
const router = express.Router();
const {
  getMyProfile,
  updateMyProfile,
  getAllEmployees,
  getEmployeeById,
  updateEmployeeByAdmin,
  deleteEmployee,
} = require('../controllers/employeeController');
const { authenticateUser, requireAdmin } = require('../middleware/authMiddleware');

router.get('/me', authenticateUser, getMyProfile);
router.put('/me', authenticateUser, updateMyProfile);

router.get('/', authenticateUser, requireAdmin, getAllEmployees);
router.get('/:id', authenticateUser, getEmployeeById);
router.put('/:id', authenticateUser, requireAdmin, updateEmployeeByAdmin);
router.delete('/:id', authenticateUser, requireAdmin, deleteEmployee);

module.exports = router;
