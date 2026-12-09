const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');

// Generate a random booking reference (e.g., CS-7X9P2A)
const generateRef = () => 'CS-' + Math.random().toString(36).substring(2, 8).toUpperCase();

// @desc    Create a new appointment
// @route   POST /api/appointments
const createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, startAt, notes } = req.body;
  if (!doctorId || !startAt) throw new ApiError(400, 'Doctor ID and start time are required.');

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) throw new ApiError(404, 'Doctor not found.');

  const startDate = new Date(startAt);
  if (startDate < new Date()) throw new ApiError(400, 'Cannot book a slot in the past.');

  const endDate = new Date(startDate.getTime() + doctor.consultationDurationMinutes * 60000);

  try {
    const appointment = await Appointment.create({
      reference: generateRef(),
      patient: req.user._id,
      doctor: doctor._id,
      clinic: doctor.clinic,
      startAt: startDate,
      endAt: endDate,
      notes: notes || '',
    });

    await appointment.populate([
      { path: 'doctor', select: 'fullName specialty' },
      { path: 'clinic', select: 'name address' }
    ]);

    res.status(201).json({ status: 'ok', data: appointment });
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, 'This time slot was just booked by someone else. Please pick another time.');
    }
    throw err;
  }
});

// @desc    Get logged in user appointments
// @route   GET /api/appointments/my
const getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patient: req.user._id })
    .populate('doctor', 'fullName specialty')
    .populate('clinic', 'name address city')
    .sort({ startAt: -1 }); // Most recent first

  res.json({ status: 'ok', data: appointments });
});

module.exports = { createAppointment, getMyAppointments };
