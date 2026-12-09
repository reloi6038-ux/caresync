const Doctor = require('../models/Doctor');
const Schedule = require('../models/Schedule');
const { 
  weekdayForDateString, 
  addDaysToDateString, 
  generateSlotsForBlock,
  todayWATDateString
} = require('../utils/timeUtils');

async function getDoctorAvailability(doctorId, startDateStr, daysCount = 7) {
  const doctor = await Doctor.findById(doctorId).lean();
  if (!doctor) throw new Error('Doctor not found');

  const schedules = await Schedule.find({ doctor: doctorId, isActive: true }).lean();
  
  const dates = [];
  for (let i = 0; i < daysCount; i++) {
    dates.push(addDaysToDateString(startDateStr, i));
  }

  const availability = dates.map(dateStr => {
    const dow = weekdayForDateString(dateStr);
    const blocks = schedules.filter(s => s.weekday === dow);
    
    let daySlots = [];
    blocks.forEach(block => {
      const slots = generateSlotsForBlock(
        dateStr, 
        block.startTime, 
        block.endTime, 
        doctor.consultationDurationMinutes
      );
      daySlots = [...daySlots, ...slots];
    });

    // Filter out slots in the past (if querying today)
    const now = new Date().getTime();
    daySlots = daySlots.filter(slot => new Date(slot.startAt).getTime() > now);

    return {
      date: dateStr,
      dayOfWeek: dow,
      slots: daySlots
    };
  });

  return availability;
}

module.exports = { getDoctorAvailability };
