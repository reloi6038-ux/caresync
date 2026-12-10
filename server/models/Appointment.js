const mongoose = require('mongoose');
const { baseSchemaOptions } = require('../utils/schemaOptions');

const adminNotesSchema = new mongoose.Schema({
  text: { type: String, maxlength: 1000 },
  authorName: { type: String },
  updatedAt: { type: Date },
}, { _id: false });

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
    adminNotes: { type: adminNotesSchema, default: () => ({}) },
  },
  baseSchemaOptions('appointments')
);

appointmentSchema.index(
  { doctor: 1, startAt: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' } }
);

module.exports = mongoose.model('Appointment', appointmentSchema);