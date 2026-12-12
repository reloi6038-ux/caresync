// app.js — CareSync Backend API

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const { getDbInfo } = require('./utils/dbState');

// Load all models
require('./models');

const app = express();

app.disable('x-powered-by');

// ---- Security & Compression ----
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Gzip compression: Only compress responses larger than 1KB
app.use(compression({
  threshold: 1024, // Don't gzip tiny responses (saves CPU)
  level: 6,        // Balance between speed and compression ratio (0-9)
}));

// ---- Body Parsers ----
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// ---- Logging ----
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ---- Root Route (Health Check) ----
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'caresync-api',
    message: 'CareSync API is running. Access endpoints under /api/*',
    health: '/api/health',
  });
});

// ---- API Health Check ----
app.get('/api/health', (req, res) => {
  const db = getDbInfo();
  res.status(200).json({
    status: db.state === 'connected' ? 'ok' : 'degraded',
    service: 'caresync-api',
    version: '1.0.0',
    database: db,
  });
});

// ---- API Routes ----
const authRoutes = require('./routes/authRoutes');
const clinicRoutes = require('./routes/clinicRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/clinics', clinicRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/admin', adminRoutes);

// ---- 404 for API ----
app.use('/api', (req, res) => {
  res.status(404).json({ status: 'error', message: 'API route not found' });
});

// ---- Global 404 ----
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Route not found' });
});

// ---- Centralized Error Handler ----
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) console.error('[error]', err);

  res.status(statusCode).json({
    status: 'error',
    message: statusCode === 500 ? 'Something went wrong.' : err.message,
  });
});

module.exports = app;