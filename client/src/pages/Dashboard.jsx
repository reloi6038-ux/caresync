import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Calendar, Clock, MapPin, XCircle, CalendarX, Download, RotateCcw, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments/my');
      setAppointments(res.data.data);
    } catch (err) {
      console.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment? This cannot be undone.')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel appointment.');
    }
  };

  // --- Calendar Generation Logic ---
  const generateICS = (appt) => {
    const start = new Date(appt.startAt);
    const end = new Date(appt.endAt);

    const formatDate = (date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//CareSync//Appointment//EN
BEGIN:VEVENT
SUMMARY:Appointment with ${appt.doctor.fullName}
DTSTART:${formatDate(start)}
DTEND:${formatDate(end)}
LOCATION:${appt.clinic.name}, ${appt.clinic.address}
DESCRIPTION:Booking Reference: ${appt.reference}\\nPlease arrive 10 minutes early.
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CareSync-Appointment-${appt.reference}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getGoogleCalendarUrl = (appt) => {
    const start = new Date(appt.startAt);
    const end = new Date(appt.endAt);
    
    const formatDate = (date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const dates = `${formatDate(start)}/${formatDate(end)}`;
    const title = encodeURIComponent(`Appointment with ${appt.doctor.fullName}`);
    const details = encodeURIComponent(`Booking Reference: ${appt.reference}`);
    const location = encodeURIComponent(`${appt.clinic.name}, ${appt.clinic.address}`);

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
  };

  const now = new Date();
  const upcoming = appointments.filter(a => a.status === 'confirmed' && new Date(a.startAt) >= now);
  const past = appointments.filter(a => a.status !== 'confirmed' || new Date(a.startAt) < now);
  
  const displayList = tab === 'upcoming' ? upcoming : past;

  if (loading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold text-ink-900">My Dashboard</h1>
        <p className="text-ink-500 mt-1">Welcome back, {user.fullName}. Manage your upcoming visits here.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200 dark:border-slate-800 mb-8">
        <button 
          onClick={() => setTab('upcoming')} 
          className={`pb-4 px-2 text-sm font-bold transition-all border-b-2 ${tab === 'upcoming' ? 'border-brand-600 text-brand-600' : 'border-transparent text-ink-500 hover:text-ink-900'}`}
        >
          Upcoming Appointments ({upcoming.length})
        </button>
        <button 
          onClick={() => setTab('past')} 
          className={`pb-4 px-2 text-sm font-bold transition-all border-b-2 ${tab === 'past' ? 'border-brand-600 text-brand-600' : 'border-transparent text-ink-500 hover:text-ink-900'}`}
        >
          Past & Cancelled ({past.length})
        </button>
      </div>

      {displayList.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
          <CalendarX className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-ink-900 mb-1">No appointments found</h3>
          <p className="text-ink-500 mb-6">You don't have any {tab} appointments yet.</p>
          <Link to="/clinics" className="bg-brand-600 hover:bg-brand-500 text-white px-6 py-2.5 rounded-lg font-semibold text-sm transition-colors">
            Find a Clinic
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {displayList.map((appt, i) => {
            const date = new Date(appt.startAt);
            const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
            const dateStr = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
            
            let statusColor = 'bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400';
            if (appt.status === 'cancelled') statusColor = 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400';
            if (appt.status === 'completed') statusColor = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

            const isUpcoming = tab === 'upcoming';

            return (
              <motion.div 
                key={appt._id} 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: i * 0.05 }} 
                className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-ink-900">{appt.doctor.fullName}</h3>
                    <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider ${statusColor}`}>
                      {appt.status}
                    </span>
                  </div>
                  <p className="text-brand-600 dark:text-brand-400 font-medium text-sm mb-4">{appt.doctor.specialty}</p>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-ink-600 dark:text-ink-300">
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {dateStr}</span>
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {time}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {appt.clinic.name}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-ink-600 dark:text-ink-300 border border-slate-200 dark:border-slate-700">REF: {appt.reference}</span>
                  
                  {isUpcoming ? (
                    <div className="flex flex-wrap justify-end gap-2 w-full">
                      <button onClick={() => generateICS(appt)} className="flex items-center gap-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-ink-700 dark:text-ink-300 px-3 py-1.5 rounded-lg transition-colors">
                        <Download className="w-3.5 h-3.5" /> Apple/Outlook
                      </button>
                      <a href={getGoogleCalendarUrl(appt)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-semibold bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-lg transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" /> Google Calendar
                      </a>
                      <button onClick={() => handleCancel(appt._id)} className="text-xs font-semibold text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors px-2 py-1.5">
                        <XCircle className="w-3.5 h-3.5" /> Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap justify-end gap-2 w-full">
                      <Link to={`/doctors/${appt.doctor._id}`} className="flex items-center gap-1.5 text-xs font-semibold bg-brand-50 hover:bg-brand-100 dark:bg-brand-900/30 dark:hover:bg-brand-900/50 text-brand-700 dark:text-brand-400 px-4 py-2 rounded-lg transition-colors">
                        <RotateCcw className="w-3.5 h-3.5" /> Book Again
                      </Link>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}