require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Clinic = require('../models/Clinic');
const Doctor = require('../models/Doctor');
const { clinics, doctors } = require('./seedData');

async function seed() {
  try {
    await connectDB();
    console.log('[seed] Clearing existing data...');
    await Clinic.deleteMany({});
    await Doctor.deleteMany({});

    console.log('[seed] Inserting clinics...');
    const createdClinics = await Clinic.insertMany(clinics);

    // Create a map of clinic names to IDs
    const clinicMap = {};
    createdClinics.forEach(c => { clinicMap[c.name] = c._id; });

    console.log('[seed] Inserting doctors and schedules...');
    const Schedule = require('../models/Schedule');
    await Schedule.deleteMany({}); // clear old schedules

    for (const d of doctors) {
      const clinicId = clinicMap[d.clinicName];
      const doctorDoc = await Doctor.create({ ...d, clinic: clinicId });
      
      if (d.schedules) {
        for (const s of d.schedules) {
          await Schedule.create({
            doctor: doctorDoc._id,
            clinic: clinicId,
            weekday: s.weekday,
            startTime: s.startTime,
            endTime: s.endTime
          });
        }
      }
    }

    console.log('✅ Seed complete!');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}
seed();

