// config/constants.js
// Shared enums used by Mongoose schemas and controllers.

const ROLES = Object.freeze({
  PATIENT: 'patient',
  CLINIC_ADMIN: 'clinic_admin',
  SUPER_ADMIN: 'super_admin',
});

const SPECIALTIES = Object.freeze([
  'General Practice',
  'Pediatrics',
  'Internal Medicine',
  'Obstetrics & Gynaecology',
  'Dermatology',
  'Cardiology',
]);

const WEEKDAYS = Object.freeze([
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
]);

module.exports = { ROLES, SPECIALTIES, WEEKDAYS };
