const mongoose = require('mongoose');
const { baseSchemaOptions } = require('../utils/schemaOptions');

const appointmentSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    clinic: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', required: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ['confirmed', 'completed', 'cancelled'],
      default: 'confirmed',
    },
    notes: { type: String, maxlength: 500 },
  },
  baseSchemaOptions('appointments')
);

// 🔑 THE CRITICAL RACE-CONDITION PROTECTION
// This ensures two patients cannot book the same doctor at the same time.
appointmentSchema.index(
  { doctor: 1, startAt: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' } }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
