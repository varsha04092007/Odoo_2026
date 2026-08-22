const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const Notification = require('../models/Notification');

// @route GET /api/payroll/me
const getMyPayroll = async (req, res) => {
  try {
    const employee = req.employee;
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found.' });
    }

    const payrolls = await Payroll.find({ employeeId: employee._id })
      .populate('employeeId', 'fullName employeeId department designation profilePicture salaryStructure')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      currentSalaryStructure: employee.salaryStructure,
      history: payrolls,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching payroll history.', error: error.message });
  }
};

// @route GET /api/payroll (HR/Admin)
const getAllPayroll = async (req, res) => {
  try {
    const { payPeriod, search, employeeId } = req.query;
    let filter = {};

    if (payPeriod) filter.payPeriod = payPeriod;
    if (employeeId) filter.employeeId = employeeId;

    let payrolls = await Payroll.find(filter)
      .populate({
        path: 'employeeId',
        select: 'fullName employeeId department designation profilePicture salaryStructure',
      })
      .sort({ createdAt: -1 });

    if (search) {
      payrolls = payrolls.filter(
        (p) =>
          p.employeeId &&
          (p.employeeId.fullName.toLowerCase().includes(search.toLowerCase()) ||
            p.employeeId.employeeId.toLowerCase().includes(search.toLowerCase()))
      );
    }

    return res.status(200).json(payrolls);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving payroll list.', error: error.message });
  }
};

// @route GET /api/payroll/:id
const getPayrollById = async (req, res) => {
  try {
    const { id } = req.params;
    const payroll = await Payroll.findById(id).populate({
      path: 'employeeId',
      select: 'fullName employeeId department designation profilePicture salaryStructure email phone address',
    });

    if (!payroll) {
      return res.status(404).json({ message: 'Payroll record not found.' });
    }

    // Check authorization
    if (req.user.role !== 'HR/Admin' && payroll.employeeId._id.toString() !== req.employee._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized to view this payroll record.' });
    }

    return res.status(200).json(payroll);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching payroll details.', error: error.message });
  }
};

// @route POST /api/payroll (HR/Admin)
const createPayroll = async (req, res) => {
  try {
    const { employeeId, payPeriod, basicSalary, allowances, deductions, paymentDate, status } = req.body;

    if (!employeeId || !payPeriod || basicSalary === undefined) {
      return res.status(400).json({ message: 'Employee ID, Pay Period, and Basic Salary are required.' });
    }

    const basic = Number(basicSalary);
    const allow = Number(allowances) || 0;
    const deduct = Number(deductions) || 0;

    if (basic < 0 || allow < 0 || deduct < 0) {
      return res.status(400).json({ message: 'Salary amounts cannot be negative.' });
    }

    const netSalary = basic + allow - deduct;

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee record not found.' });
    }

    const payroll = await Payroll.create({
      employeeId,
      payPeriod,
      basicSalary: basic,
      allowances: allow,
      deductions: deduct,
      netSalary,
      paymentDate: paymentDate || new Date(),
      status: status || 'Paid',
    });

    // Update employee default salary structure
    employee.salaryStructure = {
      basicSalary: basic,
      allowances: allow,
      deductions: deduct,
      netSalary,
    };
    await employee.save();

    // Create notification
    await Notification.create({
      userId: employee.userId,
      title: 'Payroll Slip Generated',
      message: `Your payroll for ${payPeriod} has been processed. Net Salary: $${netSalary.toLocaleString()}.`,
      type: 'payroll',
    });

    return res.status(201).json({
      success: true,
      message: 'Payroll record created successfully.',
      payroll,
    });
  } catch (error) {
    console.error('Create payroll error:', error);
    return res.status(500).json({ message: 'Error creating payroll record.', error: error.message });
  }
};

// @route PUT /api/payroll/:id (HR/Admin)
const updatePayroll = async (req, res) => {
  try {
    const { id } = req.params;
    const { basicSalary, allowances, deductions, payPeriod, paymentDate, status } = req.body;

    const payroll = await Payroll.findById(id);
    if (!payroll) {
      return res.status(404).json({ message: 'Payroll record not found.' });
    }

    if (basicSalary !== undefined) payroll.basicSalary = Number(basicSalary);
    if (allowances !== undefined) payroll.allowances = Number(allowances);
    if (deductions !== undefined) payroll.deductions = Number(deductions);
    if (payPeriod) payroll.payPeriod = payPeriod;
    if (paymentDate) payroll.paymentDate = paymentDate;
    if (status) payroll.status = status;

    payroll.netSalary = payroll.basicSalary + payroll.allowances - payroll.deductions;

    if (payroll.basicSalary < 0 || payroll.allowances < 0 || payroll.deductions < 0) {
      return res.status(400).json({ message: 'Salary amounts cannot be negative.' });
    }

    await payroll.save();

    return res.status(200).json({
      success: true,
      message: 'Payroll record updated successfully.',
      payroll,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error updating payroll record.', error: error.message });
  }
};

module.exports = {
  getMyPayroll,
  getAllPayroll,
  getPayrollById,
  createPayroll,
  updatePayroll,
};
