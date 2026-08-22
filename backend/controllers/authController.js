const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Employee = require('../models/Employee');
const Notification = require('../models/Notification');
const sendEmail = require('../utils/sendEmail');

// Helper to validate password security rules:
// Min 8 chars, at least 1 uppercase, 1 lowercase, 1 number, 1 special character
const validatePassword = (password) => {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?])[A-Za-z\d@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?]{8,}$/;
  return passwordRegex.test(password);
};

// @route POST /api/auth/register
const register = async (req, res) => {
  try {
    const { employeeId, email, password, confirmPassword, role, fullName } = req.body;

    if (!employeeId || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: 'All required fields must be filled.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        message:
          'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.',
      });
    }

    const trimmedEmpId = employeeId.trim().toUpperCase();
    const trimmedEmail = email.trim().toLowerCase();

    // Check uniqueness
    const existingEmpId = await User.findOne({ employeeId: trimmedEmpId });
    if (existingEmpId) {
      return res.status(400).json({ message: 'Employee ID is already registered.' });
    }

    const existingEmail = await User.findOne({ email: trimmedEmail });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email address is already registered.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Create User
    const userRole = role === 'HR/Admin' ? 'HR/Admin' : 'Employee';
    const user = await User.create({
      employeeId: trimmedEmpId,
      email: trimmedEmail,
      password: hashedPassword,
      role: userRole,
      emailVerified: false,
      verificationToken,
    });

    // Create Employee Profile
    const employee = await Employee.create({
      userId: user._id,
      employeeId: trimmedEmpId,
      fullName: fullName || trimmedEmpId,
      department: userRole === 'HR/Admin' ? 'Human Resources' : 'General',
      designation: userRole === 'HR/Admin' ? 'HR Manager' : 'Team Member',
      joiningDate: new Date(),
    });

    // Create welcome notification
    await Notification.create({
      userId: user._id,
      title: 'Welcome to Employee Management System',
      message: 'Please verify your email address to unlock full application access.',
      type: 'info',
    });

    // Verification Link
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const verifyUrl = `${clientUrl}/verify-email/${verificationToken}`;

    await sendEmail({
      to: trimmedEmail,
      subject: 'Verify your Employee Account Email',
      html: `<p>Welcome to Employee Management System!</p><p>Please click the link below to verify your email address:</p><a href="${verifyUrl}">${verifyUrl}</a>`,
      text: `Welcome! Please verify your account by visiting: ${verifyUrl}`,
    });

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Verification email sent.',
      verificationToken, // Provided for instant click verification in dev mode
      verifyUrl,
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({ message: 'Server error during registration.', error: error.message });
  }
};

// @route POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        message: 'Your email address has not been verified yet. Please check your email inbox.',
        emailUnverified: true,
        verificationToken: user.verificationToken,
      });
    }

    const employee = await Employee.findOne({ userId: user._id });

    // Generate JWT
    const expiresIn = rememberMe ? '30d' : '1d';
    const token = jwt.sign(
      { userId: user._id, role: user.role, employeeId: user.employeeId },
      process.env.JWT_SECRET || 'supersecretkey123',
      { expiresIn }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        employeeId: user.employeeId,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      },
      employee: employee || null,
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ message: 'Server error during login.', error: error.message });
  }
};

// @route GET /api/auth/verify-email/:token
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired email verification token.' });
    }

    user.emailVerified = true;
    user.verificationToken = undefined;
    await user.save();

    await Notification.create({
      userId: user._id,
      title: 'Email Verified',
      message: 'Your email address has been successfully verified! You now have full access.',
      type: 'success',
    });

    return res.status(200).json({
      success: true,
      message: 'Email address verified successfully! You may now sign in.',
    });
  } catch (error) {
    console.error('Verify Email Error:', error);
    return res.status(500).json({ message: 'Server error during email verification.', error: error.message });
  }
};

// @route POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Please enter your registered email address.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      // Security best practice: don't reveal user existence
      return res.status(200).json({
        success: true,
        message: 'If an account with that email exists, password reset instructions have been sent.',
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request',
      html: `<p>You requested a password reset. Click the link below to set a new password:</p><a href="${resetUrl}">${resetUrl}</a>`,
      text: `Password reset link: ${resetUrl}`,
    });

    return res.status(200).json({
      success: true,
      message: 'Password reset link sent to your email address.',
      resetToken, // Dev mode convenience
    });
  } catch (error) {
    console.error('Forgot Password Error:', error);
    return res.status(500).json({ message: 'Server error during password reset request.', error: error.message });
  }
};

// @route POST /api/auth/reset-password
const resetPassword = async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;

    if (!token || !password || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        message:
          'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.',
      });
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired password reset token.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.',
    });
  } catch (error) {
    console.error('Reset Password Error:', error);
    return res.status(500).json({ message: 'Server error during password reset.', error: error.message });
  }
};

// @route GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    const employee = await Employee.findOne({ userId: req.user._id });
    return res.status(200).json({ user, employee });
  } catch (error) {
    return res.status(500).json({ message: 'Server error retrieving current user.', error: error.message });
  }
};

module.exports = {
  register,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
  getMe,
};
