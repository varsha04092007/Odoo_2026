const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      default: '',
    },
    dateOfBirth: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Unspecified'],
      default: 'Unspecified',
    },
    address: {
      type: String,
      default: '',
    },
    profilePicture: {
      type: String,
      default: '',
    },
    department: {
      type: String,
      default: 'General',
    },
    designation: {
      type: String,
      default: 'Team Member',
    },
    joiningDate: {
      type: Date,
      default: Date.now,
    },
    employmentType: {
      type: String,
      enum: ['Full-Time', 'Part-Time', 'Contract', 'Intern'],
      default: 'Full-Time',
    },
    reportingManager: {
      type: String,
      default: 'HR Manager',
    },
    documents: [
      {
        name: { type: String },
        url: { type: String },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    salaryStructure: {
      basicSalary: { type: Number, default: 4000 },
      allowances: { type: Number, default: 800 },
      deductions: { type: Number, default: 300 },
      netSalary: { type: Number, default: 4500 },
    },
    leaveBalance: {
      paid: { type: Number, default: 12 },
      sick: { type: Number, default: 8 },
      unpaid: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Employee', employeeSchema);
