import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { MapPin, CheckCircle2, Calendar as CalIcon, Clock, ArrowLeft } from 'lucide-react';
import Badge from '../components/ui/Badge';
import { motion } from 'framer-motion';

export default function DoctorDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    Promise.all([api.get(`/doctors/${id}`), api.get(`/doctors/${id}/availability?days=7`)])
      .then(([d, a]) => {
        setDoctor(d.data.data);
        setAvailability(a.data.data);
        const first = a.data.data.find(day => day.slots.length > 0);
        if (first) setSelectedDate(first.date);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!doctor) return <div className="text-center py-20">Doctor not found.</div>;

  const activeDay = availability.find(d => d.date === selectedDate);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <Link to={`/clinics/${doctor.clinic._id}`} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to {doctor.clinic.name}
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-soft p-8 text-center sticky top-24">
            <div className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center text-brand-700 font-extrabold text-4xl mb-4">
              {doctor.fullName.split(' ').slice(-1)[0].charAt(0)}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900 flex items-center justify-center gap-1.5 mb-1">
              {doctor.fullName} {doctor.isVerified && <CheckCircle2 className="w-5 h-5 text-brand-500" />}
            </h1>
            <p className="text-brand-600 font-semibold mb-4">{doctor.specialty}</p>
            <div className="flex items-center justify-center gap-1.5 text-sm text-slate-500 mb-6">
              <MapPin className="w-4 h-4" /> {doctor.clinic.name}, {doctor.clinic.city}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed text-left">{doctor.bio}</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-soft p-8">
            <h2 className="font-display text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-2">
              <CalIcon className="w-5 h-5 text-brand-600" /> Select a slot
            </h2>

            <div className="flex gap-3 overflow-x-auto pb-4 mb-6 scrollbar-hide">
              {availability.map(day => {
                const dateObj = new Date(day.date + 'T12:00:00Z');
                const isActive = selectedDate === day.date;
                const hasSlots = day.slots.length > 0;
                return (
                  <button key={day.date} onClick={() => setSelectedDate(day.date)} disabled={!hasSlots}
                    className={`shrink-0 flex flex-col items-center justify-center w-16 h-20 rounded-2xl border-2 transition-all ${
                      isActive ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-md scale-105' :
                      hasSlots ? 'border-slate-100 bg-white hover:border-brand-300' :
                      'border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed'
                    }`}>
                    <span className="text-xs font-bold uppercase">{dateObj.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })}</span>
                    <span className="text-xl font-extrabold mt-1">{dateObj.getDate()}</span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Available Times
              </h3>
              {!activeDay || activeDay.slots.length === 0 ? (
                <div className="text-center py-10 text-slate-500 bg-slate-50 rounded-xl">No availability on this day.</div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                  {activeDay.slots.map((slot, i) => (
                    <motion.button key={slot.startAt} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }}
                      onClick={() => navigate(`/checkout?doctorId=${doctor._id}&startAt=${encodeURIComponent(slot.startAt)}`)}
                      className="py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-brand-600 hover:text-white hover:border-brand-600 hover:shadow-md transition-all">
                      {slot.display}
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
