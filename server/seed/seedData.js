const clinics = [
  {
    name: 'Lekki Medical Centre',
    description: 'A modern family clinic in the heart of Lekki Phase 1 offering general practice, paediatrics and internal medicine.',
    area: 'Lekki Phase 1', city: 'Lagos', address: '24 Admiralty Way, Lekki Phase 1, Lagos',
    phone: '+234 810 000 0001', email: 'hello@lekki-medical.test',
    specialties: ['General Practice', 'Pediatrics', 'Internal Medicine'],
    rating: 4.6, ratingCount: 128,
  },
  {
    name: 'Ikeja Family Clinic',
    description: 'Trusted by families across Ikeja GRA for over fifteen years. Warm, professional care with same-day appointments.',
    area: 'Ikeja GRA', city: 'Lagos', address: '12 Oba Akran Avenue, Ikeja GRA, Lagos',
    phone: '+234 810 000 0002', email: 'hello@ikeja-family.test',
    specialties: ['General Practice', 'Pediatrics', 'Obstetrics & Gynaecology'],
    rating: 4.4, ratingCount: 92,
  },
  {
    name: 'Wuse Specialist Hospital',
    description: 'A physician-led specialist practice in Wuse 2 combining internal medicine, cardiology and dermatology under one roof.',
    area: 'Wuse 2', city: 'Abuja', address: '8 Aminu Kano Crescent, Wuse 2, Abuja',
    phone: '+234 810 000 0003', email: 'hello@wuse-specialist.test',
    specialties: ['Internal Medicine', 'Cardiology', 'Dermatology'],
    rating: 4.7, ratingCount: 156,
  },
];

const doctors = [
  {
    fullName: 'Dr. Adaeze Nwosu', specialty: 'General Practice', clinicName: 'Lekki Medical Centre',
    email: 'adaeze.nwosu@lekki-medical.test', phone: '+234 810 100 0001',
    bio: 'Family physician with twelve years of experience caring for Lagos families.',
    consultationDurationMinutes: 20, rating: 4.8, ratingCount: 112, isVerified: true, schedules: [{ weekday: 'monday', startTime: '09:00', endTime: '13:00' }, { weekday: 'wednesday', startTime: '09:00', endTime: '13:00' }, { weekday: 'friday', startTime: '14:00', endTime: '17:00' }],
  },
  {
    fullName: 'Dr. Tunde Bakare', specialty: 'Pediatrics', clinicName: 'Lekki Medical Centre',
    email: 'tunde.bakare@lekki-medical.test', phone: '+234 810 100 0002',
    bio: 'Paediatrician focused on newborn care, childhood immunisations and developmental milestones.',
    consultationDurationMinutes: 30, rating: 4.7, ratingCount: 94, isVerified: true, schedules: [{ weekday: 'tuesday', startTime: '10:00', endTime: '15:00' }, { weekday: 'thursday', startTime: '10:00', endTime: '15:00' }],
  },
  {
    fullName: 'Dr. Funmi Adebayo', specialty: 'Internal Medicine', clinicName: 'Lekki Medical Centre',
    email: 'funmi.adebayo@lekki-medical.test', phone: '+234 810 100 0003',
    bio: 'Internal medicine physician managing chronic conditions such as hypertension and diabetes.',
    consultationDurationMinutes: 30, rating: 4.6, ratingCount: 78, isVerified: false, schedules: [{ weekday: 'monday', startTime: '14:00', endTime: '18:00' }, { weekday: 'friday', startTime: '09:00', endTime: '12:00' }],
  },
  {
    fullName: 'Dr. Fatima Abubakar', specialty: 'Internal Medicine', clinicName: 'Wuse Specialist Hospital',
    email: 'fatima.abubakar@wuse-specialist.test', phone: '+234 810 100 0007',
    bio: 'Consultant physician with a subspecialty interest in diabetes and thyroid disorders.',
    consultationDurationMinutes: 30, rating: 4.8, ratingCount: 121, isVerified: true, schedules: [{ weekday: 'wednesday', startTime: '09:00', endTime: '14:00' }],
  },
  {
    fullName: 'Dr. Chukwuemeka Obi', specialty: 'Cardiology', clinicName: 'Wuse Specialist Hospital',
    email: 'chukwuemeka.obi@wuse-specialist.test', phone: '+234 810 100 0008',
    bio: 'Cardiologist with over fifteen years of experience in preventive cardiology.',
    consultationDurationMinutes: 45, rating: 4.9, ratingCount: 88, isVerified: true, schedules: [{ weekday: 'tuesday', startTime: '09:00', endTime: '12:00' }],
  }
];

module.exports = { clinics, doctors };


const clinicAdmins = [
  { fullName: 'Adeola Balogun', email: 'lekki.admin@caresync.test', phone: '+234 810 200 0001', password: 'AdminDemo123!', clinicName: 'Lekki Medical Centre', role: 'clinic_admin' },
  { fullName: 'Ifeoma Chukwu',  email: 'ikeja.admin@caresync.test', phone: '+234 810 200 0002', password: 'AdminDemo123!', clinicName: 'Ikeja Family Clinic', role: 'clinic_admin' },
  { fullName: 'Musa Danjuma',   email: 'wuse.admin@caresync.test',  phone: '+234 810 200 0003', password: 'AdminDemo123!', clinicName: 'Wuse Specialist Hospital', role: 'clinic_admin' },
  { fullName: 'System Admin',   email: 'super@caresync.test',       phone: '+234 810 200 0004', password: 'SuperAdmin123!', clinicName: null, role: 'super_admin' },
];

const demoPatients = [
  { fullName: 'Chiamaka Okeke', email: 'demo.patient@caresync.test', phone: '+234 810 300 0001', password: 'PatientDemo123!', dateOfBirth: new Date('1992-04-18') },
];

const sampleAppointments = [
  { patientEmail: 'demo.patient@caresync.test', doctorEmail: 'adaeze.nwosu@lekki-medical.test', direction: 'next', approxDays: 2,  timeWAT: '10:00', status: 'confirmed' },
  { patientEmail: 'demo.patient@caresync.test', doctorEmail: 'adaeze.nwosu@lekki-medical.test', direction: 'prev', approxDays: 5,  timeWAT: '14:00', status: 'completed' },
  { patientEmail: 'demo.patient@caresync.test', doctorEmail: 'tunde.bakare@lekki-medical.test', direction: 'prev', approxDays: 10, timeWAT: '09:30', status: 'cancelled' },
];

module.exports = { clinics, doctors, clinicAdmins, demoPatients, sampleAppointments };
