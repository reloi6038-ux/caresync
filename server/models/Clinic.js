// models/Clinic.js
// A clinic in the CareSync network.

const mongoose = require('mongoose');
const { baseSchemaOptions } = require('../utils/schemaOptions');
const { SPECIALTIES } = require('../config/constants');

const HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const dayHoursSchema = new mongoose.Schema(
  {
    open: { type: String, default: '09:00', match: [HHMM_RE, 'Open must be HH:MM.'] },
    close: { type: String, default: '17:00', match: [HHMM_RE, 'Close must be HH:MM.'] },
    closed: { type: Boolean, default: false },
  },
  { _id: false }
);

function defaultHours() {
  const workday = () => ({ open: '09:00', close: '17:00', closed: false });
  return {
    monday: workday(), tuesday: workday(), wednesday: workday(),
    thursday: workday(), friday: workday(),
    saturday: { open: '10:00', close: '14:00', closed: false },
    sunday: { open: '00:00', close: '00:00', closed: true },
  };
}

const clinicSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Clinic name is required.'],
      trim: true,
      unique: true, // unique index created automatically as `name_1`
      minlength: [3, 'Clinic name is too short.'],
      maxlength: [120, 'Clinic name is too long.'],
    },
    description: {
      type: String,
      required: [true, 'Clinic description is required.'],
      trim: true,
      maxlength: [800, 'Description is too long.'],
    },
    area: {
      type: String,
      required: [true, 'Area is required.'],
      trim: true,
      maxlength: [80, 'Area name is too long.'],
    },
    city: {
      type: String,
      required: [true, 'City is required.'],
      trim: true,
      maxlength: [80, 'City name is too long.'],
    },
    address: {
      type: String,
      required: [true, 'Street address is required.'],
      trim: true,
      maxlength: [200, 'Address is too long.'],
    },
    phone: {
      type: String,
      required: [true, 'Clinic phone is required.'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Clinic email is required.'],
      trim: true,
      lowercase: true,
    },
    specialties: {
      type: [{ type: String, enum: SPECIALTIES }],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one specialty is required.',
      },
    },
    openingHours: {
      type: new mongoose.Schema(
        {
          monday: dayHoursSchema, tuesday: dayHoursSchema, wednesday: dayHoursSchema,
          thursday: dayHoursSchema, friday: dayHoursSchema, saturday: dayHoursSchema,
          sunday: dayHoursSchema,
        },
        { _id: false }
      ),
      default: defaultHours,
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  baseSchemaOptions('clinics')
);

// Text index for Phase 4 search (weights favour name & specialty).
clinicSchema.index(
  {
    name: 'text', description: 'text', area: 'text', city: 'text', specialties: 'text',
  },
  {
    weights: { name: 5, specialties: 4, area: 3, city: 3, description: 1 },
    name: 'clinic_text_search',
  }
);

// Compound index for filter-by-city/area queries.
clinicSchema.index({ isActive: 1, city: 1, area: 1 }, { name: 'clinic_city_area' });

module.exports = mongoose.model('Clinic', clinicSchema);
