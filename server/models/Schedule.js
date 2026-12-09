const mongoose = require('mongoose');
const { baseSchemaOptions } = require('../utils/schemaOptions');
const { WEEKDAYS } = require('../config/constants');

const HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const scheduleSchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    clinic: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', required: true },
    weekday: { type: String, enum: WEEKDAYS, required: true },
    startTime: { type: String, required: true, match: [HHMM_RE, 'Must be HH:MM'] },
    endTime: { type: String, required: true, match: [HHMM_RE, 'Must be HH:MM'] },
    isActive: { type: Boolean, default: true },
  },
  baseSchemaOptions('schedules')
);

scheduleSchema.index({ doctor: 1, weekday: 1, isActive: 1 }, { name: 'schedule_doctor_weekday_active' });

module.exports = mongoose.model('Schedule', scheduleSchema);
