const Leave = require('../models/Leave');
const Employee = require('../models/Employee');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @route POST /api/leaves
const createLeave = async (req, res) => {
  try {
    const employee = req.employee;
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found.' });
    }

    const { leaveType, startDate, endDate, remarks } = req.body;

    if (!leaveType || !startDate || !endDate) {
      return res.status(400).json({ message: 'Leave type, start date, and end date are required.' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      return res.status(400).json({ message: 'End date cannot be prior to start date.' });
    }

    const timeDiff = end.getTime() - start.getTime();
    const numberOfDays = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;

    // Check balance if Paid or Sick
    const currentBalance = employee.leaveBalance[leaveType.toLowerCase()] || 0;
    if (leaveType !== 'Unpaid' && currentBalance < numberOfDays) {
      return res.status(400).json({
        message: `Insufficient ${leaveType} leave balance. Available: ${currentBalance} day(s), requested: ${numberOfDays} day(s).`,
      });
    }

    const leave = await Leave.create({
      employeeId: employee._id,
      leaveType,
      startDate: start,
      endDate: end,
      numberOfDays,
      remarks: remarks || '',
      status: 'Pending',
    });

    // Send notification
    await Notification.create({
      userId: req.user._id,
      title: 'Leave Request Submitted',
      message: `Your ${leaveType} leave request for ${numberOfDays} day(s) (${startDate} to ${endDate}) is under HR review.`,
      type: 'leave',
    });

    return res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully!',
      leave,
    });
  } catch (error) {
    console.error('Create leave error:', error);
    return res.status(500).json({ message: 'Error submitting leave request.', error: error.message });
  }
};

// @route GET /api/leaves/me
const getMyLeaves = async (req, res) => {
  try {
    const employee = req.employee;
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found.' });
    }

    const leaves = await Leave.find({ employeeId: employee._id }).sort({ createdAt: -1 });

    return res.status(200).json({
      leaveBalance: employee.leaveBalance,
      leaves,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving leave requests.', error: error.message });
  }
};

// @route DELETE /api/leaves/:id (Cancel Pending Leave)
const cancelLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = req.employee;

    const leave = await Leave.findById(id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found.' });
    }

    if (leave.employeeId.toString() !== employee._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized to cancel this leave request.' });
    }

    if (leave.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending leave requests can be cancelled.' });
    }

    await Leave.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Leave request cancelled successfully.',
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error cancelling leave request.', error: error.message });
  }
};

// @route GET /api/leaves (HR/Admin)
const getAllLeaves = async (req, res) => {
  try {
    const { leaveType, status, employeeId } = req.query;
    let filter = {};

    if (leaveType) filter.leaveType = leaveType;
    if (status) filter.status = status;
    if (employeeId) filter.employeeId = employeeId;

    const leaves = await Leave.find(filter)
      .populate({
        path: 'employeeId',
        select: 'fullName employeeId department designation profilePicture leaveBalance',
      })
      .sort({ createdAt: -1 });

    return res.status(200).json(leaves);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching leave requests.', error: error.message });
  }
};

// @route PUT /api/leaves/:id/approve (HR/Admin)
const approveLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminComment } = req.body;

    const leave = await Leave.findById(id).populate('employeeId');
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found.' });
    }

    if (leave.status === 'Approved') {
      return res.status(400).json({ message: 'Leave request is already approved.' });
    }

    leave.status = 'Approved';
    if (adminComment !== undefined) leave.adminComment = adminComment;
    await leave.save();

    // Deduct leave balance for employee
    const employee = await Employee.findById(leave.employeeId._id);
    if (employee) {
      const typeKey = leave.leaveType.toLowerCase();
      if (employee.leaveBalance[typeKey] !== undefined) {
        employee.leaveBalance[typeKey] = Math.max(0, employee.leaveBalance[typeKey] - leave.numberOfDays);
        await employee.save();
      }

      // Send notification to employee
      await Notification.create({
        userId: employee.userId,
        title: 'Leave Request Approved',
        message: `Your ${leave.leaveType} leave request (${leave.numberOfDays} day(s)) has been approved. ${adminComment ? 'Remark: ' + adminComment : ''}`,
        type: 'success',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Leave request approved successfully.',
      leave,
    });
  } catch (error) {
    console.error('Approve leave error:', error);
    return res.status(500).json({ message: 'Error approving leave request.', error: error.message });
  }
};

// @route PUT /api/leaves/:id/reject (HR/Admin)
const rejectLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminComment } = req.body;

    const leave = await Leave.findById(id).populate('employeeId');
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found.' });
    }

    leave.status = 'Rejected';
    if (adminComment !== undefined) leave.adminComment = adminComment;
    await leave.save();

    const employee = await Employee.findById(leave.employeeId._id);
    if (employee) {
      await Notification.create({
        userId: employee.userId,
        title: 'Leave Request Rejected',
        message: `Your ${leave.leaveType} leave request was rejected. ${adminComment ? 'Reason: ' + adminComment : ''}`,
        type: 'warning',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Leave request rejected.',
      leave,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error rejecting leave request.', error: error.message });
  }
};

module.exports = {
  createLeave,
  getMyLeaves,
  cancelLeave,
  getAllLeaves,
  approveLeave,
  rejectLeave,
};
