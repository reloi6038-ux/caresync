// models/User.js
// Patients and clinic administrators. Doctors are NOT users — they get their
// own model and are managed by clinic admins.

const mongoose = require('mongoose');
const { baseSchemaOptions } = require('../utils/schemaOptions');
const { ROLES } = require('../config/constants');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
      minlength: [2, 'Full name is too short.'],
      maxlength: [100, 'Full name is too long.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true, // Mongoose creates a unique index named `email_1`
      lowercase: true,
      trim: true,
      match: [EMAIL_RE, 'Please provide a valid email address.'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required.'],
      trim: true,
      match: [PHONE_RE, 'Please provide a valid phone number.'],
    },
    passwordHash: {
      type: String,
      select: false,
    },
    dateOfBirth: { type: Date },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.PATIENT,
      required: true,
    },
    clinic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      default: null,
    },
    isActive: { type: Boolean, default: true },
  },
  baseSchemaOptions('users')
);

// Sparse compound index for clinic-scoped admin/doctor lookups.
userSchema.index({ clinic: 1 }, { sparse: true, name: 'user_clinic_sparse' });
// Role lookups (e.g. "find all admins").
userSchema.index({ role: 1 }, { name: 'user_role' });

module.exports = mongoose.model('User', userSchema);
