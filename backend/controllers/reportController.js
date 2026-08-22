const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Payroll = require('../models/Payroll');

const getTodayString = () => {
  return new Date().toISOString().split('T')[0];
};

// @route GET /api/reports/dashboard (HR/Admin Analytics)
const getDashboardStats = async (req, res) => {
  try {
    const today = getTodayString();

    const totalEmployees = await Employee.countDocuments();
    const todayAttendance = await Attendance.find({ date: today });
    
    const presentToday = todayAttendance.filter((a) => a.status === 'Present' || a.status === 'Half-day').length;
    const absentToday = todayAttendance.filter((a) => a.status === 'Absent').length;
    const leaveToday = todayAttendance.filter((a) => a.status === 'Leave').length;

    const pendingLeaveRequests = await Leave.countDocuments({ status: 'Pending' });

    // Aggregate monthly payroll summary for current month
    const latestPayrolls = await Payroll.find({ status: 'Paid' }).sort({ createdAt: -1 });
    const totalPayrollExpense = latestPayrolls.reduce((sum, p) => sum + (p.netSalary || 0), 0);

    // Department Breakdown
    const departmentAgg = await Employee.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
    ]);

    // Leave Types breakdown
    const leaveStats = await Leave.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    return res.status(200).json({
      totalEmployees,
      presentToday,
      absentToday: Math.max(0, totalEmployees - presentToday - leaveToday),
      employeesOnLeave: leaveToday,
      pendingLeaveRequests,
      payrollSummary: totalPayrollExpense,
      departments: departmentAgg.map((d) => ({ name: d._id || 'Unassigned', count: d.count })),
      leaveStats,
    });
  } catch (error) {
    console.error('Dashboard Stats Error:', error);
    return res.status(500).json({ message: 'Error retrieving dashboard analytics.', error: error.message });
  }
};

// @route GET /api/reports/attendance
const getAttendanceReport = async (req, res) => {
  try {
    const { startDate, endDate, department } = req.query;
    let filter = {};

    if (startDate && endDate) {
      filter.date = { $gte: startDate, $lte: endDate };
    }

    let logs = await Attendance.find(filter).populate({
      path: 'employeeId',
      select: 'fullName employeeId department designation',
    });

    if (department) {
      logs = logs.filter((l) => l.employeeId && l.employeeId.department === department);
    }

    const presentCount = logs.filter((l) => l.status === 'Present').length;
    const halfDayCount = logs.filter((l) => l.status === 'Half-day').length;
    const absentCount = logs.filter((l) => l.status === 'Absent').length;
    const leaveCount = logs.filter((l) => l.status === 'Leave').length;

    return res.status(200).json({
      summary: {
        totalRecords: logs.length,
        present: presentCount,
        halfDay: halfDayCount,
        absent: absentCount,
        leave: leaveCount,
      },
      logs,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error generating attendance report.', error: error.message });
  }
};

// @route GET /api/reports/leave
const getLeaveReport = async (req, res) => {
  try {
    const leaves = await Leave.find().populate({
      path: 'employeeId',
      select: 'fullName employeeId department designation',
    });

    const pending = leaves.filter((l) => l.status === 'Pending').length;
    const approved = leaves.filter((l) => l.status === 'Approved').length;
    const rejected = leaves.filter((l) => l.status === 'Rejected').length;

    const paidLeaves = leaves.filter((l) => l.leaveType === 'Paid').length;
    const sickLeaves = leaves.filter((l) => l.leaveType === 'Sick').length;
    const unpaidLeaves = leaves.filter((l) => l.leaveType === 'Unpaid').length;

    return res.status(200).json({
      summary: {
        totalRequests: leaves.length,
        pending,
        approved,
        rejected,
        byType: { paid: paidLeaves, sick: sickLeaves, unpaid: unpaidLeaves },
      },
      leaves,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error generating leave report.', error: error.message });
  }
};

// @route GET /api/reports/payroll
const getPayrollReport = async (req, res) => {
  try {
    const payrolls = await Payroll.find().populate({
      path: 'employeeId',
      select: 'fullName employeeId department designation',
    });

    const totalBasic = payrolls.reduce((s, p) => s + (p.basicSalary || 0), 0);
    const totalAllowances = payrolls.reduce((s, p) => s + (p.allowances || 0), 0);
    const totalDeductions = payrolls.reduce((s, p) => s + (p.deductions || 0), 0);
    const totalNet = payrolls.reduce((s, p) => s + (p.netSalary || 0), 0);

    return res.status(200).json({
      summary: {
        totalPayrolls: payrolls.length,
        totalBasic,
        totalAllowances,
        totalDeductions,
        totalNet,
      },
      payrolls,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error generating payroll report.', error: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAttendanceReport,
  getLeaveReport,
  getPayrollReport,
};
