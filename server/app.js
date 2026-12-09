// app.js — Express application configuration.

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const { getDbInfo } = require('./utils/dbState');

// Load all models so Mongoose registers them before any route needs them.
require('./models');

const app = express();

app.disable('x-powered-by');

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(morgan('dev'));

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

// ---- Health check ----
app.get('/api/health', (req, res) => {
  const db = getDbInfo();
  res.status(200).json({
    status: db.state === 'connected' ? 'ok' : 'degraded',
    service: 'caresync-api',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database: db,
  });
});

// ---- 404 for API ----
app.use('/api', (req, res) => {
  res.status(404).json({ status: 'error', message: 'API route not found' });
});

// ---- Generic 404 ----
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Route not found' });
});

// ---- Centralized error handler ----
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) console.error('[error]', err);

  res.status(statusCode).json({
    status: 'error',
    message: statusCode === 500 ? 'Something went wrong.' : err.message,
  });
});

module.exports = app;





