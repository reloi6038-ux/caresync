const WAT_OFFSET_MS = 60 * 60 * 1000;
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

// Gets today's date as YYYY-MM-DD in WAT
function todayWATDateString() {
  const wat = new Date(Date.now() + WAT_OFFSET_MS);
  return wat.toISOString().split('T')[0];
}

// Gets the weekday name for a YYYY-MM-DD string
function weekdayForDateString(dateStr) {
  // Using UTC methods prevents local timezone shifting on the server
  const d = new Date(`${dateStr}T00:00:00Z`);
  return WEEKDAYS[d.getUTCDay()];
}

// Add N days to a YYYY-MM-DD string
function addDaysToDateString(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().split('T')[0];
}

// Format UTC Date to WAT "HH:MM"
function formatWATTime(date) {
  const wat = new Date(date.getTime() + WAT_OFFSET_MS);
  const h = String(wat.getUTCHours()).padStart(2, '0');
  const m = String(wat.getUTCMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

// Generate slots for a specific date given schedule blocks and duration
function generateSlotsForBlock(dateStr, startTime, endTime, durationMinutes) {
  const blockStart = new Date(`${dateStr}T${startTime}:00+01:00`);
  const blockEnd = new Date(`${dateStr}T${endTime}:00+01:00`);
  
  const durMs = durationMinutes * 60 * 1000;
  const slots = [];
  let current = blockStart.getTime();

  while (current + durMs <= blockEnd.getTime()) {
    const startAt = new Date(current);
    slots.push({
      startAt: startAt.toISOString(),
      display: formatWATTime(startAt)
    });
    current += durMs;
  }
  return slots;
}

module.exports = {
  todayWATDateString,
  weekdayForDateString,
  addDaysToDateString,
  formatWATTime,
  generateSlotsForBlock
};
