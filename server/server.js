// server.js — Entry point. Connects to MongoDB, then starts the HTTP server.

const connectDB = require('./config/db');
const app = require('./app');
const mongoose = require('mongoose');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
  } catch (err) {
    console.error('[server] Startup aborted — database connection failed.');
    console.error('[server] Check MONGODB_URI in server/.env and Atlas network access.');
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    console.log(`[server] CareSync API listening on http://localhost:${PORT}`);
  });

  process.on('SIGTERM', () => {
    console.log('[server] SIGTERM received. Shutting down gracefully.');
    server.close(async () => {
      try { await mongoose.disconnect(); } catch (_) {}
      process.exit(0);
    });
  });
}

start();
