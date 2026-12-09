import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, MapPin, Loader2, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Checkout() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const doctorId = searchParams.get('doctorId');
  const startAt = searchParams.get('startAt');
  
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (!doctorId || !startAt) {
      navigate('/clinics');
      return;
    }
    // Fetch doctor details for the summary
    api.get(`/doctors/${doctorId}`)
      .then(res => setDoctor(res.data.data))
      .catch(() => setError('Could not load doctor details.'))
      .finally(() => setLoading(false));
  }, [doctorId, startAt, navigate]);

  const handleConfirm = async () => {
    if (!user) {
      // If not logged in, redirect to login with a return URL
      const returnUrl = `/checkout?doctorId=${doctorId}&startAt=${startAt}`;
      navigate(`/login?redirect=${encodeURIComponent(returnUrl)}`);
      return;
    }

    setBooking(true);
    setError('');
    
    try {
      const res = await api.post('/appointments', { doctorId, startAt });
      setSuccess(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed.');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div></div>;
  if (!doctor) return <div className="text-center py-20 text-slate-500">Doctor not found.</div>;

  const startDate = new Date(startAt);
  const dateString = startDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const timeString = startDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  // SUCCESS SCREEN
  if (success) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Booking Confirmed!</h1>
          <p className="text-slate-500 mb-8">Your appointment has been successfully scheduled.</p>
          
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-8 text-left">
            <div className="text-center pb-6 mb-6 border-b border-slate-100">
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-1">Booking Reference</p>
              <p className="text-3xl font-mono font-bold text-brand-600">{success.reference}</p>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between"><span className="text-slate-500">Doctor</span><span className="font-semibold text-slate-900">{success.doctor.fullName}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Clinic</span><span className="font-semibold text-slate-900">{success.clinic.name}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Date</span><span className="font-semibold text-slate-900">{dateString}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Time</span><span className="font-semibold text-slate-900">{timeString}</span></div>
            </div>
          </div>
          
          <Link to="/dashboard" className="bg-brand-600 hover:bg-brand-500 text-white px-8 py-3 rounded-xl font-semibold shadow-lg transition-all inline-block w-full">
            Go to My Dashboard
          </Link>
        </motion.div>
      </div>
    );
  }

  // CHECKOUT SCREEN
  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Confirm your appointment</h1>
      
      {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 border border-red-200">{error}</div>}

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-4 border-b border-slate-100">Appointment Summary</h2>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="font-medium text-slate-900">{dateString}</p>
              <p className="text-sm text-slate-500">{timeString} - {doctor.consultationDurationMinutes} mins</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="font-medium text-slate-900">{doctor.fullName}</p>
              <p className="text-sm text-slate-500">{doctor.specialty}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="font-medium text-slate-900">{doctor.clinic.name}</p>
              <p className="text-sm text-slate-500">{doctor.clinic.address}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-50 rounded-2xl p-4 mb-8 text-sm text-slate-600 border border-slate-200">
        <p><strong>Note:</strong> By confirming, you agree to attend this appointment. If you cannot make it, please cancel or reschedule at least 24 hours in advance.</p>
      </div>

      <button 
        onClick={handleConfirm} 
        disabled={booking}
        className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70"
      >
        {booking ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Booking'}
      </button>
    </div>
  );
}
