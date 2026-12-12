const Clinic = require('../models/Clinic');
const Doctor = require('../models/Doctor');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');

// @desc    Get all clinics
// @route   GET /api/clinics
const getClinics = asyncHandler(async (req, res) => {
  const { city, specialty, q } = req.query;
  let query = { isActive: true };

  if (city) query.city = city;
  if (specialty) query.specialties = specialty;
  if (q) {
    query.$or = [
      { name: { $regex: q, $options: 'i' } },
      { area: { $regex: q, $options: 'i' } },
    ];
  }

  const clinics = await Clinic.find(query).sort({ rating: -1 }).lean();
  
  // Fetch all doctors for these clinics to create a preview
  const clinicIds = clinics.map(c => c._id);
  const doctors = await Doctor.find({ clinic: { $in: clinicIds }, isActive: true })
    .select('fullName specialty clinic')
    .lean();

  // Attach a preview of doctors to each clinic
  const clinicsWithDoctors = clinics.map(clinic => {
    const clinicDoctors = doctors.filter(d => d.clinic.toString() === clinic._id.toString());
    return {
      ...clinic,
      doctorCount: clinicDoctors.length,
      doctorPreview: clinicDoctors.slice(0, 4) // Only send top 4 for the avatars
    };
  });

  res.json({ status: 'ok', data: clinicsWithDoctors });
});

// @desc    Get single clinic with full doctors
// @route   GET /api/clinics/:id
const getClinicById = asyncHandler(async (req, res) => {
  const clinic = await Clinic.findById(req.params.id);
  if (!clinic) throw new ApiError(404, 'Clinic not found');

  const doctors = await Doctor.find({ clinic: clinic._id, isActive: true })
    .select('-__v')
    .sort({ rating: -1 });

  res.json({ status: 'ok', data: { ...clinic.toObject(), doctors } });
});

module.exports = { getClinics, getClinicById };