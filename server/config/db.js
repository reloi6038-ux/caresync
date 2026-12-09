// config/db.js
// Single entry point for the MongoDB connection.

const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      'MONGODB_URI is not set. Open server/.env and add your Atlas connection string.'
    );
  }

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    const conn = mongoose.connection;
    console.log(`[db] Connected — database: ${conn.name}, host: ${conn.host}`);

    conn.on('error', (err) => {
      console.error('[db] Connection error:', err.message);
    });
    conn.on('disconnected', () => {
      console.warn('[db] MongoDB disconnected.');
    });

    return conn;
  } catch (err) {
    console.error('[db] MongoDB connection failed:', err.message);
    throw err;
  }
}

module.exports = connectDB;
