const Clinic = require('../models/Clinic');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Schedule = require('../models/Schedule');
const Appointment = require('../models/Appointment');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { todayWATDateString } = require('../utils/timeUtils');

// Super admins see everything; clinic admins are scoped to their clinic.
const scope = (user) => (user.role === 'super_admin' ? {} : { clinic: user.clinic });

// @desc  GET /api/admin/stats
const getStats = asyncHandler(async (req, res) => {
  const base = scope(req.user);
  const now = new Date();
  const today = todayWATDateString();
  const todayStart = new Date(`${today}T00:00:00+01:00`);
  const todayEnd = new Date(`${today}T23:59:59+01:00`);

  const [todayCount, upcomingCount, completedCount, cancelledCount, doctorsActive, patientCount] = await Promise.all([
    Appointment.countDocuments({ ...base, status: 'confirmed', startAt: { $gte: todayStart, $lte: todayEnd } }),
    Appointment.countDocuments({ ...base, status: 'confirmed', startAt: { $gt: now } }),
    Appointment.countDocuments({ ...base, status: 'completed' }),
    Appointment.countDocuments({ ...base, status: 'cancelled' }),
    Doctor.countDocuments({ ...base, isActive: true }),
    User.countDocuments({ role: 'patient', isActive: true }),
  ]);

  res.json({
    status: 'ok',
    data: { todayCount, upcomingCount, completedCount, cancelledCount, doctorsActive, patientCount },
  });
});

// @desc  GET /api/admin/appointments
const listAppointments = asyncHandler(async (req, res) => {
  const filter = scope(req.user);
  if (req.query.status) filter.status = req.query.status;
  if (req.query.date) {
    const start = new Date(`${req.query.date}T00:00:00+01:00`);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    filter.startAt = { $gte: start, $lt: end };
  }

  const appts = await Appointment.find(filter)
    .populate('patient', 'fullName email phone')
    .populate('doctor', 'fullName specialty')
    .populate('clinic', 'name city')
    .sort({ startAt: -1 })
    .limit(200);

  res.json({ status: 'ok', data: appts });
});

// @desc  PATCH /api/admin/appointments/:id/complete
const completeAppointment = asyncHandler(async (req, res) => {
  const appt = await Appointment.findOneAndUpdate(
    { _id: req.params.id, ...scope(req.user), status: 'confirmed' },
    { status: 'completed' },
    { new: true }
  );
  if (!appt) throw new ApiError(404, 'Appointment not found or not confirmed.');
  res.json({ status: 'ok', data: appt });
});

// @desc  PATCH /api/admin/appointments/:id/cancel
const cancelAppointment = asyncHandler(async (req, res) => {
  const appt = await Appointment.findOneAndUpdate(
    { _id: req.params.id, ...scope(req.user), status: 'confirmed' },
    { status: 'cancelled' },
    { new: true }
  );
  if (!appt) throw new ApiError(404, 'Appointment not found or not confirmed.');
  res.json({ status: 'ok', data: appt });
});

// @desc  GET /api/admin/doctors
const listDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find(scope(req.user))
    .populate('clinic', 'name city')
    .sort({ fullName: 1 });
  res.json({ status: 'ok', data: doctors });
});

// @desc  POST /api/admin/doctors
const createDoctor = asyncHandler(async (req, res) => {
  const { fullName, specialty, email, phone, bio, consultationDurationMinutes, clinicId } = req.body;
  if (!fullName || !specialty) throw new ApiError(400, 'Full name and specialty are required.');

  let clinic = req.user.clinic;
  if (req.user.role === 'super_admin') {
    if (!clinicId) throw new ApiError(400, 'Clinic ID is required for super admin.');
    clinic = clinicId;
  }

  const doctor = await Doctor.create({
    fullName, specialty, email, phone, bio,
    consultationDurationMinutes: consultationDurationMinutes || 30,
    clinic,
  });
  res.status(201).json({ status: 'ok', data: doctor });
});

// @desc  PATCH /api/admin/doctors/:id
const updateDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOneAndUpdate(
    { _id: req.params.id, ...scope(req.user) },
    req.body,
    { new: true, runValidators: true }
  );
  if (!doctor) throw new ApiError(404, 'Doctor not found.');
  res.json({ status: 'ok', data: doctor });
});

// @desc  PATCH /api/admin/doctors/:id/toggle
const toggleDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ _id: req.params.id, ...scope(req.user) });
  if (!doctor) throw new ApiError(404, 'Doctor not found.');
  doctor.isActive = !doctor.isActive;
  await doctor.save();
  res.json({ status: 'ok', data: doctor });
});

// @desc  GET /api/admin/doctors/:doctorId/schedules
const listSchedules = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ _id: req.params.doctorId, ...scope(req.user) });
  if (!doctor) throw new ApiError(404, 'Doctor not found.');
  const schedules = await Schedule.find({ doctor: doctor._id }).sort({ weekday: 1, startTime: 1 });
  res.json({ status: 'ok', data: schedules });
});

// @desc  POST /api/admin/doctors/:doctorId/schedules
const createSchedule = asyncHandler(async (req, res) => {
  const { weekday, startTime, endTime } = req.body;
  if (!weekday || !startTime || !endTime) throw new ApiError(400, 'All fields required.');

  const doctor = await Doctor.findOne({ _id: req.params.doctorId, ...scope(req.user) });
  if (!doctor) throw new ApiError(404, 'Doctor not found.');

  const existing = await Schedule.find({ doctor: doctor._id, weekday, isActive: true }).lean();
  const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  for (const s of existing) {
    if (toMin(startTime) < toMin(s.endTime) && toMin(s.startTime) < toMin(endTime)) {
      throw new ApiError(409, `Overlaps existing block ${s.startTime}-${s.endTime}.`);
    }
  }

  const schedule = await Schedule.create({ doctor: doctor._id, clinic: doctor.clinic, weekday, startTime, endTime });
  res.status(201).json({ status: 'ok', data: schedule });
});

// @desc  DELETE /api/admin/schedules/:id
const deleteSchedule = asyncHandler(async (req, res) => {
  const schedule = await Schedule.findOne({ _id: req.params.id, ...scope(req.user) });
  if (!schedule) throw new ApiError(404, 'Schedule not found.');
  await Schedule.findByIdAndDelete(req.params.id);
  res.json({ status: 'ok', message: 'Schedule deleted.' });
});


// @desc  PATCH /api/admin/appointments/:id/notes
const updateNotes = asyncHandler(async (req, res) => {
  const { text } = req.body || {};
  if (!text || text.trim().length === 0) throw new ApiError(422, 'Note text is required.');
  if (text.length > 1000) throw new ApiError(422, 'Note is too long (max 1000 chars).');

  const appt = await Appointment.findOne({ _id: req.params.id, ...scope(req.user) });
  if (!appt) throw new ApiError(404, 'Appointment not found.');

  appt.adminNotes = {
    text: text.trim(),
    authorName: req.user.fullName,
    updatedAt: new Date(),
  };
  await appt.save();

  res.json({ status: 'ok', data: appt });
});


// @desc  GET /api/admin/patients/:id
const getPatientDetails = asyncHandler(async (req, res) => {
  const patientId = req.params.id;
  if (!require('mongoose').isValidObjectId(patientId)) throw new ApiError(404, 'Patient not found.');

  const User = require('../models/User');
  const patient = await User.findById(patientId).select('fullName email phone dateOfBirth createdAt').lean();
  if (!patient) throw new ApiError(404, 'Patient not found.');

  const appointments = await Appointment.find({ patient: patientId, ...scope(req.user) })
    .populate('doctor', 'fullName specialty')
    .sort({ startAt: -1 })
    .lean();

  res.json({ status: 'ok', data: { patient, appointments } });
});

module.exports = {
  getStats, listAppointments, completeAppointment, cancelAppointment,
  listDoctors, createDoctor, updateDoctor, toggleDoctor,
  listSchedules, createSchedule, deleteSchedule,
  updateNotes, getPatientDetails,
};