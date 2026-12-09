const Doctor = require('../models/Doctor');
const scheduleService = require('../services/scheduleService');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { todayWATDateString } = require('../utils/timeUtils');

// @desc    Get single doctor
// @route   GET /api/doctors/:id
const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate('clinic', 'name area city address');
  if (!doctor) throw new ApiError(404, 'Doctor not found');
  res.json({ status: 'ok', data: doctor });
});

// @desc    Get doctor availability
// @route   GET /api/doctors/:id/availability
const getAvailability = asyncHandler(async (req, res) => {
  const startDate = req.query.date || todayWATDateString();
  const days = parseInt(req.query.days) || 7;
  
  const availability = await scheduleService.getDoctorAvailability(req.params.id, startDate, days);
  res.json({ status: 'ok', data: availability });
});

module.exports = { getDoctorById, getAvailability };
