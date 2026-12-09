import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { MapPin, Phone, Mail, Star, CheckCircle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ClinicDetails() {
  const { id } = useParams();
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClinic = async () => {
      try {
        const res = await api.get(`/clinics/${id}`);
        setClinic(res.data.data);
      } catch (err) {
        console.error('Failed to load clinic', err);
      } finally {
        setLoading(false);
      }
    };
    fetchClinic();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div></div>;
  if (!clinic) return <div className="text-center py-20 text-slate-500">Clinic not found.</div>;

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start gap-6">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 mb-2">{clinic.name}</h1>
              <p className="flex items-center gap-2 text-slate-600 mb-4"><MapPin className="w-5 h-5" /> {clinic.address}</p>
              <div className="flex gap-4 text-sm font-medium text-slate-600">
                <span className="flex items-center gap-1"><Phone className="w-4 h-4"/> {clinic.phone}</span>
                <span className="flex items-center gap-1"><Mail className="w-4 h-4"/> {clinic.email}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-brand-50 px-4 py-2 rounded-xl text-brand-700 font-bold text-lg">
              <Star className="w-5 h-5 fill-brand-500 text-brand-500" />
              {clinic.rating.toFixed(1)} <span className="text-brand-500/60 text-sm font-normal">({clinic.ratingCount} reviews)</span>
            </div>
          </div>
          <p className="mt-6 text-slate-600 leading-relaxed max-w-3xl">{clinic.description}</p>
        </div>

        <h2 className="text-2xl font-bold text-slate-900 mb-6">Available Doctors</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {clinic.doctors.map((doc, i) => (
            <motion.div key={doc._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
              <Link to={`/doctors/${doc._id}`} className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 hover:border-brand-300 hover:shadow-md transition-all group">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xl">
                  {doc.fullName.split(' ')[1]?.charAt(0) || doc.fullName.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 flex items-center gap-1">
                    {doc.fullName}
                    {doc.isVerified && <CheckCircle className="w-4 h-4 text-brand-500" />}
                  </h3>
                  <p className="text-sm text-brand-600 font-medium">{doc.specialty}</p>
                  <p className="text-xs text-slate-500 mt-1">{doc.consultationDurationMinutes} min consultation</p>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" />
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
