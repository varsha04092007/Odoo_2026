const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/User');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Payroll = require('../models/Payroll');
const Notification = require('../models/Notification');

const seedData = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('[Seed] Database already contains users. Skipping auto-seed.');
      return;
    }

    console.log('[Seed] Database empty. Creating demo users & employees...');

    const salt = await bcrypt.genSalt(10);

    // 1. HR Admin Account
    const adminPassword = await bcrypt.hash('Admin@123', salt);
    const adminUser = await User.create({
      employeeId: 'EMP001',
      email: 'admin@company.com',
      password: adminPassword,
      role: 'HR/Admin',
      emailVerified: true,
    });

    const adminEmployee = await Employee.create({
      userId: adminUser._id,
      employeeId: 'EMP001',
      fullName: 'Sarah Jenkins (HR Manager)',
      phone: '+1 555-0199',
      dateOfBirth: new Date('1988-04-12'),
      gender: 'Female',
      address: '100 Executive Blvd, San Francisco, CA',
      profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
      department: 'Human Resources',
      designation: 'HR Director',
      joiningDate: new Date('2020-01-15'),
      employmentType: 'Full-Time',
      reportingManager: 'CEO',
      salaryStructure: {
        basicSalary: 6500,
        allowances: 1200,
        deductions: 500,
        netSalary: 7200,
      },
    });

    // 2. Employee 1 (John Doe)
    const emp1Password = await bcrypt.hash('Employee@123', salt);
    const emp1User = await User.create({
      employeeId: 'EMP002',
      email: 'john.doe@company.com',
      password: emp1Password,
      role: 'Employee',
      emailVerified: true,
    });

    const emp1Employee = await Employee.create({
      userId: emp1User._id,
      employeeId: 'EMP002',
      fullName: 'John Doe',
      phone: '+1 555-0142',
      dateOfBirth: new Date('1992-08-22'),
      gender: 'Male',
      address: '452 Tech Way, Austin, TX',
      profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      department: 'Engineering',
      designation: 'Senior Software Engineer',
      joiningDate: new Date('2021-06-01'),
      employmentType: 'Full-Time',
      reportingManager: 'Sarah Jenkins',
      salaryStructure: {
        basicSalary: 5500,
        allowances: 900,
        deductions: 400,
        netSalary: 6000,
      },
      leaveBalance: {
        paid: 10,
        sick: 7,
        unpaid: 0,
      },
    });

    // 3. Employee 2 (Jane Smith)
    const emp2Password = await bcrypt.hash('Employee@123', salt);
    const emp2User = await User.create({
      employeeId: 'EMP003',
      email: 'jane.smith@company.com',
      password: emp2Password,
      role: 'Employee',
      emailVerified: true,
    });

    const emp2Employee = await Employee.create({
      userId: emp2User._id,
      employeeId: 'EMP003',
      fullName: 'Jane Smith',
      phone: '+1 555-0188',
      dateOfBirth: new Date('1995-11-05'),
      gender: 'Female',
      address: '789 Design Street, Seattle, WA',
      profilePicture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&auto=format&fit=crop&q=80',
      department: 'Marketing',
      designation: 'Lead UI/UX Designer',
      joiningDate: new Date('2022-03-10'),
      employmentType: 'Full-Time',
      reportingManager: 'Sarah Jenkins',
      salaryStructure: {
        basicSalary: 4800,
        allowances: 800,
        deductions: 350,
        netSalary: 5250,
      },
      leaveBalance: {
        paid: 12,
        sick: 5,
        unpaid: 0,
      },
    });

    console.log('[Seed] Creating sample attendance logs...');
    const today = new Date();
    const formatDateStr = (d) => d.toISOString().split('T')[0];

    // Attendance for John Doe
    for (let i = 0; i < 5; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = formatDateStr(d);

      const checkInTime = new Date(d);
      checkInTime.setHours(9, 0, 0);
      const checkOutTime = new Date(d);
      checkOutTime.setHours(17, 30, 0);

      await Attendance.create({
        employeeId: emp1Employee._id,
        date: dateStr,
        checkIn: checkInTime,
        checkOut: i === 0 ? undefined : checkOutTime,
        totalHours: i === 0 ? 0 : 8.5,
        status: 'Present',
      });
    }

    // Attendance for Jane Smith
    for (let i = 0; i < 5; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = formatDateStr(d);

      const checkInTime = new Date(d);
      checkInTime.setHours(9, 15, 0);
      const checkOutTime = new Date(d);
      checkOutTime.setHours(17, 15, 0);

      await Attendance.create({
        employeeId: emp2Employee._id,
        date: dateStr,
        checkIn: checkInTime,
        checkOut: checkOutTime,
        totalHours: 8.0,
        status: i === 2 ? 'Half-day' : 'Present',
      });
    }

    console.log('[Seed] Creating sample leave requests...');
    const nextWeekStart = new Date(today);
    nextWeekStart.setDate(today.getDate() + 3);
    const nextWeekEnd = new Date(today);
    nextWeekEnd.setDate(today.getDate() + 5);

    await Leave.create({
      employeeId: emp1Employee._id,
      leaveType: 'Paid',
      startDate: nextWeekStart,
      endDate: nextWeekEnd,
      numberOfDays: 3,
      remarks: 'Attending annual tech conference and personal downtime.',
      status: 'Pending',
    });

    const pastLeaveStart = new Date(today);
    pastLeaveStart.setDate(today.getDate() - 10);
    const pastLeaveEnd = new Date(today);
    pastLeaveEnd.setDate(today.getDate() - 9);

    await Leave.create({
      employeeId: emp2Employee._id,
      leaveType: 'Sick',
      startDate: pastLeaveStart,
      endDate: pastLeaveEnd,
      numberOfDays: 2,
      remarks: 'Flu and rest doctor advice.',
      status: 'Approved',
      adminComment: 'Get well soon!',
    });

    console.log('[Seed] Creating sample payroll entries...');
    await Payroll.create({
      employeeId: emp1Employee._id,
      payPeriod: '2026-07',
      basicSalary: 5500,
      allowances: 900,
      deductions: 400,
      netSalary: 6000,
      paymentDate: new Date('2026-07-31'),
      status: 'Paid',
    });

    await Payroll.create({
      employeeId: emp2Employee._id,
      payPeriod: '2026-07',
      basicSalary: 4800,
      allowances: 800,
      deductions: 350,
      netSalary: 5250,
      paymentDate: new Date('2026-07-31'),
      status: 'Paid',
    });

    console.log('[Seed] Creating sample notifications...');
    await Notification.create({
      userId: emp1User._id,
      title: 'Welcome John!',
      message: 'Your employee profile is active. You can punch in daily and submit leave applications.',
      type: 'info',
      isRead: false,
    });

    await Notification.create({
      userId: adminUser._id,
      title: 'Pending Leave Request',
      message: 'John Doe has submitted a Paid leave request for 3 days awaiting approval.',
      type: 'leave',
      isRead: false,
    });

    console.log('===========================================================');
    console.log('       SEED DATA GENERATED SUCCESSFULLY!                   ');
    console.log('===========================================================');
  } catch (error) {
    console.error('[Seed Error]:', error);
  }
};

module.exports = seedData;

if (require.main === module) {
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/employee_management';
  mongoose.connect(MONGO_URI).then(() => {
    seedData().then(() => process.exit(0));
  });
}
