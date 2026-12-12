const express = require('express');
const router = express.Router();
const c = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('clinic_admin', 'super_admin'));

router.get('/stats', c.getStats);
router.get('/patients/:id', c.getPatientDetails);

router.get('/appointments', c.listAppointments);
router.patch('/appointments/:id/complete', c.completeAppointment);
router.patch('/appointments/:id/cancel', c.cancelAppointment);
router.patch('/appointments/:id/notes', c.updateNotes);

router.get('/doctors', c.listDoctors);
router.post('/doctors', c.createDoctor);
router.patch('/doctors/:id', c.updateDoctor);
router.patch('/doctors/:id/toggle', c.toggleDoctor);

router.get('/doctors/:doctorId/schedules', c.listSchedules);
router.post('/doctors/:doctorId/schedules', c.createSchedule);
router.delete('/schedules/:id', c.deleteSchedule);

module.exports = router;