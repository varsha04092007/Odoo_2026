const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');

const getTodayString = () => {
  return new Date().toISOString().split('T')[0];
};

// @route POST /api/attendance/check-in
const checkIn = async (req, res) => {
  try {
    const employee = req.employee;
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found.' });
    }

    const today = getTodayString();

    let attendance = await Attendance.findOne({ employeeId: employee._id, date: today });
    if (attendance && attendance.checkIn) {
      return res.status(400).json({ message: `You have already checked in today at ${new Date(attendance.checkIn).toLocaleTimeString()}.` });
    }

    if (!attendance) {
      attendance = new Attendance({
        employeeId: employee._id,
        date: today,
        checkIn: new Date(),
        status: 'Present',
      });
    } else {
      attendance.checkIn = new Date();
      attendance.status = 'Present';
    }

    await attendance.save();

    return res.status(200).json({
      success: true,
      message: 'Checked in successfully!',
      attendance,
    });
  } catch (error) {
    console.error('Check-in error:', error);
    return res.status(500).json({ message: 'Error processing check-in.', error: error.message });
  }
};

// @route POST /api/attendance/check-out
const checkOut = async (req, res) => {
  try {
    const employee = req.employee;
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found.' });
    }

    const today = getTodayString();
    const attendance = await Attendance.findOne({ employeeId: employee._id, date: today });

    if (!attendance || !attendance.checkIn) {
      return res.status(400).json({ message: 'You must check in first before checking out.' });
    }

    if (attendance.checkOut) {
      return res.status(400).json({ message: `You have already checked out today at ${new Date(attendance.checkOut).toLocaleTimeString()}.` });
    }

    const checkOutTime = new Date();
    const checkInTime = new Date(attendance.checkIn);
    const durationHours = parseFloat(((checkOutTime - checkInTime) / (1000 * 60 * 60)).toFixed(2));

    attendance.checkOut = checkOutTime;
    attendance.totalHours = durationHours;

    if (durationHours < 4) {
      attendance.status = 'Half-day';
    } else {
      attendance.status = 'Present';
    }

    await attendance.save();

    return res.status(200).json({
      success: true,
      message: 'Checked out successfully!',
      attendance,
    });
  } catch (error) {
    console.error('Check-out error:', error);
    return res.status(500).json({ message: 'Error processing check-out.', error: error.message });
  }
};

// @route GET /api/attendance/me
const getMyAttendance = async (req, res) => {
  try {
    const employee = req.employee;
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found.' });
    }

    const attendanceRecords = await Attendance.find({ employeeId: employee._id }).sort({ date: -1 });

    const today = getTodayString();
    const todayRecord = attendanceRecords.find((rec) => rec.date === today) || null;

    return res.status(200).json({
      todayRecord,
      history: attendanceRecords,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving attendance records.', error: error.message });
  }
};

// @route GET /api/attendance (HR/Admin)
const getAllAttendance = async (req, res) => {
  try {
    const { employeeId, date, department, startDate, endDate } = req.query;
    let filter = {};

    if (date) {
      filter.date = date;
    } else if (startDate && endDate) {
      filter.date = { $gte: startDate, $lte: endDate };
    }

    if (employeeId) {
      filter.employeeId = employeeId;
    }

    let records = await Attendance.find(filter)
      .populate({
        path: 'employeeId',
        select: 'fullName employeeId department designation profilePicture',
      })
      .sort({ date: -1, createdAt: -1 });

    if (department) {
      records = records.filter(rec => rec.employeeId && rec.employeeId.department === department);
    }

    return res.status(200).json(records);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving all attendance records.', error: error.message });
  }
};

// @route PUT /api/attendance/:id (HR/Admin)
const updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { checkIn, checkOut, totalHours, status } = req.body;

    const record = await Attendance.findById(id);
    if (!record) {
      return res.status(404).json({ message: 'Attendance record not found.' });
    }

    if (checkIn) record.checkIn = new Date(checkIn);
    if (checkOut) record.checkOut = new Date(checkOut);
    if (totalHours !== undefined) record.totalHours = Number(totalHours);
    if (status) record.status = status;

    await record.save();

    return res.status(200).json({
      success: true,
      message: 'Attendance record updated successfully.',
      attendance: record,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error updating attendance record.', error: error.message });
  }
};

module.exports = {
  checkIn,
  checkOut,
  getMyAttendance,
  getAllAttendance,
  updateAttendance,
};
