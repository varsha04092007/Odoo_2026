const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const seedData = require('./scripts/seed');

dotenv.config();

const app = express();

// Database Connection & Auto Seed
connectDB().then(async () => {
  await seedData();
});

// Middleware
app.use(cors({ origin: '*' }));

// Handle JSON body parsing with error fallback
app.use((req, res, next) => {
  express.json()(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: 'Malformed JSON payload in request body.' });
    }
    next();
  });
});

app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/employees', require('./routes/employeeRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/leaves', require('./routes/leaveRoutes'));
app.use('/api/payroll', require('./routes/payrollRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Employee Management API is running cleanly.' });
});

// Central Error Handler
app.use((err, req, res, next) => {
  console.error('[Global Error]', err.message);
  res.status(err.status || 500).json({
    message: err.message || 'An unexpected server error occurred.',
  });
});

// Prevent process crash from uncaught errors
process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception]', err.message);
});
process.on('unhandledRejection', (reason) => {
  console.error('[Unhandled Rejection]', reason);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`   Employee Management Backend Server Running      `);
  console.log(`   URL: http://localhost:${PORT}                      `);
  console.log(`====================================================`);
});
