// models/Doctor.js
// A doctor attached to exactly one clinic.

const mongoose = require('mongoose');
const { baseSchemaOptions } = require('../utils/schemaOptions');
const { SPECIALTIES } = require('../config/constants');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;

const doctorSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Doctor full name is required.'],
      trim: true,
      minlength: [3, 'Doctor full name is too short.'],
      maxlength: [120, 'Doctor full name is too long.'],
    },
    specialty: {
      type: String,
      required: [true, 'Specialty is required.'],
      enum: SPECIALTIES,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, 'Bio is too long.'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [EMAIL_RE, 'Please provide a valid email.'],
    },
    phone: {
      type: String,
      trim: true,
      match: [PHONE_RE, 'Please provide a valid phone.'],
    },
    clinic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: [true, 'Doctor must belong to a clinic.'],
    },
    consultationDurationMinutes: {
      type: Number,
      default: 30,
      min: [10, 'Consultation must be at least 10 minutes.'],
      max: [120, 'Consultation must be at most 120 minutes.'],
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
  },
  baseSchemaOptions('doctors')
);

// Compound indexes only — no single-field duplicates (learned from Clearslot).
doctorSchema.index({ clinic: 1, isActive: 1 }, { name: 'doctor_clinic_active' });
doctorSchema.index({ specialty: 1, isActive: 1 }, { name: 'doctor_specialty_active' });

module.exports = mongoose.model('Doctor', doctorSchema);
