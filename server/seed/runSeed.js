require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Clinic = require('../models/Clinic');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Schedule = require('../models/Schedule');
const Appointment = require('../models/Appointment');
const { clinics, doctors, clinicAdmins, demoPatients, sampleAppointments } = require('./seedData');
const { todayWATDateString, addDaysToDateString, weekdayForDateString } = require('../utils/timeUtils');

const BCRYPT_ROUNDS = 10;

function snapToWorkingDay(startDateStr, doctorWeekdays, direction) {
  const step = direction === 'prev' ? -1 : 1;
  let d = startDateStr;
  for (let i = 0; i < 14; i++) {
    if (doctorWeekdays.includes(weekdayForDateString(d))) return d;
    d = addDaysToDateString(d, step);
  }
  return startDateStr;
}

async function seed() {
  try {
    await connectDB();
    console.log('[seed] Clearing existing data...');
    await Promise.all([
      Clinic.deleteMany({}), Doctor.deleteMany({}), User.deleteMany({}),
      Schedule.deleteMany({}), Appointment.deleteMany({}),
    ]);

    // 1. Clinics
    const createdClinics = await Clinic.insertMany(clinics);
    const clinicMap = {};
    createdClinics.forEach(c => { clinicMap[c.name] = c._id; });

    // 2. Doctors + Schedules
    const doctorMap = {};
    for (const d of doctors) {
      const { schedules, clinicName, ...doctorData } = d;
      const doctorDoc = await Doctor.create({ ...doctorData, clinic: clinicMap[clinicName] });
      doctorMap[d.email] = doctorDoc;
      for (const s of (schedules || [])) {
        await Schedule.create({
          doctor: doctorDoc._id, clinic: clinicMap[clinicName],
          weekday: s.weekday, startTime: s.startTime, endTime: s.endTime,
        });
      }
    }

    // 3. Clinic admins
    for (const a of clinicAdmins) {
      const passwordHash = await bcrypt.hash(a.password, BCRYPT_ROUNDS);
      await User.create({
        fullName: a.fullName, email: a.email.toLowerCase(), phone: a.phone,
        passwordHash, role: a.role,
        clinic: a.clinicName ? clinicMap[a.clinicName] : null,
      });
    }

    // 4. Demo patients
    const patientMap = {};
    for (const p of demoPatients) {
      const passwordHash = await bcrypt.hash(p.password, BCRYPT_ROUNDS);
      const patient = await User.create({
        fullName: p.fullName, email: p.email.toLowerCase(), phone: p.phone,
        passwordHash, role: 'patient', dateOfBirth: p.dateOfBirth,
      });
      patientMap[p.email] = patient;
    }

    // 5. Sample appointments
    const today = todayWATDateString();
    for (const a of sampleAppointments) {
      const patient = patientMap[a.patientEmail];
      const doctor = doctorMap[a.doctorEmail];
      if (!patient || !doctor) continue;

      const schedules = await Schedule.find({ doctor: doctor._id }).lean();
      const doctorWeekdays = [...new Set(schedules.map(s => s.weekday))];

      const approxDate = addDaysToDateString(today, a.direction === 'prev' ? -a.approxDays : a.approxDays);
      const dateStr = snapToWorkingDay(approxDate, doctorWeekdays, a.direction);
      const startAt = new Date(`${dateStr}T${a.timeWAT}:00+01:00`);
      const endAt = new Date(startAt.getTime() + doctor.consultationDurationMinutes * 60000);

      await Appointment.create({
        reference: 'CS-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
        patient: patient._id, doctor: doctor._id, clinic: doctor.clinic,
        startAt, endAt, status: a.status,
      });
    }

    console.log('✅ Seed complete!');
    console.log('   Demo accounts:');
    console.log('   • Patient     : demo.patient@caresync.test / PatientDemo123!');
    console.log('   • Lekki Admin : lekki.admin@caresync.test  / AdminDemo123!');
    console.log('   • Ikeja Admin : ikeja.admin@caresync.test  / AdminDemo123!');
    console.log('   • Wuse Admin  : wuse.admin@caresync.test   / AdminDemo123!');
    console.log('   • Super Admin : super@caresync.test        / SuperAdmin123!');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}
seed();
