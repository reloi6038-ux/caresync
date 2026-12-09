const express = require('express');
const router = express.Router();
const { getDoctorById, getAvailability } = require('../controllers/doctorController');

router.get('/:id', getDoctorById);
router.get('/:id/availability', getAvailability);

module.exports = router;
