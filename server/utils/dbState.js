// utils/dbState.js
// Reports Mongoose connection state in plain English for the health endpoint.

const mongoose = require('mongoose');

const STATE_NAMES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

function getDbState() {
  return STATE_NAMES[mongoose.connection.readyState] || 'unknown';
}

function getDbInfo() {
  const conn = mongoose.connection;
  return {
    state: getDbState(),
    name: conn.name || null,
    host: conn.host || null,
  };
}

module.exports = { getDbState, getDbInfo };
