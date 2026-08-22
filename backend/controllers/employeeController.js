const Employee = require('../models/Employee');
const User = require('../models/User');

// @route GET /api/employees/me
const getMyProfile = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id }).populate('userId', 'email role employeeId emailVerified');
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found.' });
    }
    return res.status(200).json(employee);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving employee profile.', error: error.message });
  }
};

// @route PUT /api/employees/me
// Employees can edit ONLY: phone, address, profilePicture
const updateMyProfile = async (req, res) => {
  try {
    const { phone, address, profilePicture } = req.body;

    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found.' });
    }

    if (phone !== undefined) employee.phone = phone;
    if (address !== undefined) employee.address = address;
    if (profilePicture !== undefined) employee.profilePicture = profilePicture;

    await employee.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      employee,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error updating profile.', error: error.message });
  }
};

// @route GET /api/employees (HR/Admin)
const getAllEmployees = async (req, res) => {
  try {
    const { department, search } = req.query;
    let filter = {};

    if (department) {
      filter.department = department;
    }

    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } },
      ];
    }

    const employees = await Employee.find(filter)
      .populate('userId', 'email role emailVerified')
      .sort({ createdAt: -1 });

    return res.status(200).json(employees);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching employees list.', error: error.message });
  }
};

// @route GET /api/employees/:id (HR/Admin or Self)
const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findById(id).populate('userId', 'email role emailVerified');
    
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    // Check authorization: standard employee can only see their own profile
    if (req.user.role !== 'HR/Admin' && employee.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized to view this employee profile.' });
    }

    return res.status(200).json(employee);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving employee details.', error: error.message });
  }
};

// @route PUT /api/employees/:id (HR/Admin only)
const updateEmployeeByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      fullName,
      phone,
      dateOfBirth,
      gender,
      address,
      profilePicture,
      department,
      designation,
      joiningDate,
      employmentType,
      reportingManager,
      salaryStructure,
      role,
      documents,
    } = req.body;

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    if (fullName !== undefined) employee.fullName = fullName;
    if (phone !== undefined) employee.phone = phone;
    if (dateOfBirth !== undefined) employee.dateOfBirth = dateOfBirth;
    if (gender !== undefined) employee.gender = gender;
    if (address !== undefined) employee.address = address;
    if (profilePicture !== undefined) employee.profilePicture = profilePicture;
    if (department !== undefined) employee.department = department;
    if (designation !== undefined) employee.designation = designation;
    if (joiningDate !== undefined) employee.joiningDate = joiningDate;
    if (employmentType !== undefined) employee.employmentType = employmentType;
    if (reportingManager !== undefined) employee.reportingManager = reportingManager;
    if (documents !== undefined) employee.documents = documents;

    if (salaryStructure) {
      const basicSalary = Number(salaryStructure.basicSalary) || 0;
      const allowances = Number(salaryStructure.allowances) || 0;
      const deductions = Number(salaryStructure.deductions) || 0;
      const netSalary = basicSalary + allowances - deductions;

      employee.salaryStructure = {
        basicSalary,
        allowances,
        deductions,
        netSalary,
      };
    }

    await employee.save();

    // If role updated, update User record
    if (role && ['Employee', 'HR/Admin'].includes(role)) {
      await User.findByIdAndUpdate(employee.userId, { role });
    }

    return res.status(200).json({
      success: true,
      message: 'Employee updated successfully by Admin.',
      employee,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error updating employee record.', error: error.message });
  }
};

// @route DELETE /api/employees/:id (HR/Admin only)
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    await User.findByIdAndDelete(employee.userId);
    await Employee.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Employee and user account deleted successfully.',
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error deleting employee record.', error: error.message });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getAllEmployees,
  getEmployeeById,
  updateEmployeeByAdmin,
  deleteEmployee,
};
