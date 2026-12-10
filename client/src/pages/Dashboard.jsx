import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Calendar, Clock, MapPin, XCircle, CalendarX } from 'lucide-react';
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
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel appointment.');
    }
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
        <h1 className="text-3xl font-extrabold text-slate-900">My Dashboard</h1>
        <p className="text-slate-500 mt-1">Welcome back, {user.fullName}.</p>
      </div>

      <div className="flex gap-4 border-b border-slate-200 mb-8">
        <button 
          onClick={() => setTab('upcoming')} 
          className={`pb-4 px-2 text-sm font-bold transition-all border-b-2 ${tab === 'upcoming' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
        >
          Upcoming Appointments ({upcoming.length})
        </button>
        <button 
          onClick={() => setTab('past')} 
          className={`pb-4 px-2 text-sm font-bold transition-all border-b-2 ${tab === 'past' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
        >
          Past & Cancelled ({past.length})
        </button>
      </div>

      {displayList.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 bg-white rounded-3xl border border-slate-200">
          <CalendarX className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900">No appointments found</h3>
          <p className="text-slate-500">You don't have any {tab} appointments yet.</p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {displayList.map((appt, i) => {
            const date = new Date(appt.startAt);
            const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
            const dateStr = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
            
            let statusColor = 'bg-green-100 text-green-700';
            if (appt.status === 'cancelled') statusColor = 'bg-red-100 text-red-700';
            if (appt.status === 'completed') statusColor = 'bg-slate-100 text-slate-700';
            if (tab === 'upcoming' && new Date(appt.startAt) < now) statusColor = 'bg-amber-100 text-amber-700'; // Past pending

            return (
              <motion.div 
                key={appt._id} 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: i * 0.05 }} 
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
              >
                
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-slate-900">{appt.doctor.fullName}</h3>
                    <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider ${statusColor}`}>{appt.status}</span>
                  </div>
                  <p className="text-brand-600 font-medium text-sm mb-4">{appt.doctor.specialty}</p>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {dateStr}</span>
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {time}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {appt.clinic.name}</span>
                  </div>
                  {appt.adminNotes && appt.adminNotes.text && (
                    <div className="mt-4 bg-brand-50 border-l-4 border-brand-500 rounded-lg p-3">
                      <p className="text-xs font-bold text-brand-700 mb-1">Note from clinic</p>
                      <p className="text-sm text-slate-700">{appt.adminNotes.text}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                  <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-600 border border-slate-200">REF: {appt.reference}</span>
                  {tab === 'upcoming' && (
                    <button onClick={() => handleCancel(appt._id)} className="text-sm font-semibold text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors">
                      <XCircle className="w-4 h-4" /> Cancel Appointment
                    </button>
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
