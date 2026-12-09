import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { MapPin, CheckCircle, Calendar as CalendarIcon, Clock, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DoctorDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    const fetchDoctorData = async () => {
      try {
        const [docRes, availRes] = await Promise.all([
          api.get(`/doctors/${id}`),
          api.get(`/doctors/${id}/availability?days=7`)
        ]);
        setDoctor(docRes.data.data);
        setAvailability(availRes.data.data);
        
        // Auto-select the first day that has slots
        const firstAvailableDay = availRes.data.data.find(d => d.slots.length > 0);
        if (firstAvailableDay) setSelectedDate(firstAvailableDay.date);
        
      } catch (err) {
        console.error('Failed to load doctor', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctorData();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div></div>;
  if (!doctor) return <div className="text-center py-20 text-slate-500">Doctor not found.</div>;

  const activeDay = availability.find(d => d.date === selectedDate);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <Link to={`/clinics/${doctor.clinic._id}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-brand-600 mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to {doctor.clinic.name}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Profile */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm text-center">
            <div className="w-24 h-24 mx-auto bg-brand-50 rounded-full flex items-center justify-center text-brand-600 text-3xl font-bold mb-4">
              {doctor.fullName.split(' ')[1]?.charAt(0) || doctor.fullName.charAt(0)}
            </div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center justify-center gap-2">
              {doctor.fullName}
              {doctor.isVerified && <CheckCircle className="w-5 h-5 text-brand-500" />}
            </h1>
            <p className="text-brand-600 font-medium mb-4">{doctor.specialty}</p>
            <div className="flex items-center justify-center gap-2 text-sm text-slate-500 mb-6">
              <MapPin className="w-4 h-4" /> {doctor.clinic.name}, {doctor.clinic.city}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{doctor.bio}</p>
          </div>
        </div>

        {/* Right Column: Booking */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-brand-600" /> Select an Appointment
            </h2>

            {/* Date Strip */}
            <div className="flex gap-3 overflow-x-auto pb-4 mb-6 scrollbar-hide">
              {availability.map((day) => {
                const dateObj = new Date(day.date + 'T12:00:00Z');
                const isSelected = selectedDate === day.date;
                const hasSlots = day.slots.length > 0;

                return (
                  <button
                    key={day.date}
                    onClick={() => setSelectedDate(day.date)}
                    disabled={!hasSlots}
                    className={`flex-shrink-0 flex flex-col items-center justify-center w-16 h-20 rounded-2xl border-2 transition-all ${
                      isSelected 
                        ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-sm scale-105' 
                        : hasSlots 
                          ? 'border-slate-100 bg-white hover:border-brand-300 text-slate-700' 
                          : 'border-slate-100 bg-slate-50 text-slate-400 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <span className="text-xs font-semibold uppercase">{dateObj.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })}</span>
                    <span className="text-xl font-bold mt-1">{dateObj.getDate()}</span>
                  </button>
                );
              })}
            </div>

            {/* Slots Grid */}
            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-sm font-semibold text-slate-500 mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Available Times
              </h3>
              
              {!activeDay || activeDay.slots.length === 0 ? (
                <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-xl">
                  No availability for this day. Please select another date.
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {activeDay.slots.map((slot, i) => (
                    <motion.button
                      key={slot.startAt}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => navigate(`/book?doctorId=${doctor._id}&startAt=${encodeURIComponent(slot.startAt)}`)}
                      className="py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-brand-600 hover:text-white hover:border-brand-600 transition-all shadow-sm"
                    >
                      {slot.display}
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
