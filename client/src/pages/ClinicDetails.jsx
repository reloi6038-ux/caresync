import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { MapPin, Phone, Mail, Star, CheckCircle2, ArrowRight, ArrowLeft, Clock } from 'lucide-react';
import Badge from '../components/ui/Badge';
import ScrollReveal from '../components/ui/ScrollReveal';
import { getClinicImage } from '../utils/clinicImages';
import { motion } from 'framer-motion';

export default function ClinicDetails() {
  const { id } = useParams();
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/clinics/${id}`).then(r => setClinic(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!clinic) return <div className="text-center py-20">Clinic not found.</div>;

  return (
    <div>
      <section className="mesh-bg border-b border-slate-200 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <Link to="/clinics" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to clinics
          </Link>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl border border-slate-200 shadow-soft overflow-hidden">
            <div className="h-56 md:h-64 relative">
              <img src={getClinicImage(clinic)} alt={clinic.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/40 to-transparent" />
              <div className="absolute bottom-6 left-6 md:left-8 right-6">
                <h1 className="font-display text-3xl md:text-4xl font-extrabold text-white mb-2">{clinic.name}</h1>
                <p className="flex items-center gap-2 text-white/90 text-sm"><MapPin className="w-4 h-4" /> {clinic.address}</p>
              </div>
              <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-3 text-center shadow-lg">
                <div className="flex items-center gap-1 justify-center mb-0.5">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="font-extrabold text-lg text-slate-900">{clinic.rating.toFixed(1)}</span>
                </div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">{clinic.ratingCount} reviews</p>
              </div>
            </div>
            <div className="p-6 md:p-8">
              <div className="flex flex-wrap gap-4 text-sm text-slate-600 mb-4">
                <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> {clinic.phone}</span>
                <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {clinic.email}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-6">
                {clinic.specialties.map(s => <Badge key={s} variant="brand">{s}</Badge>)}
              </div>
              <p className="text-slate-600 leading-relaxed max-w-3xl">{clinic.description}</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="font-display text-2xl font-extrabold text-slate-900 mb-6">Our Doctors</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {clinic.doctors.map((d, i) => (
              <ScrollReveal key={d._id} delay={i * 0.05}>
                <Link to={`/doctors/${d._id}`} className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-medium transition-all group">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center font-extrabold text-xl text-brand-700 shrink-0">
                    {d.fullName.split(' ').slice(-1)[0].charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 flex items-center gap-1.5 truncate">
                      {d.fullName}
                      {d.isVerified && <CheckCircle2 className="w-4 h-4 text-brand-500 shrink-0" />}
                    </h3>
                    <p className="text-sm text-brand-600 font-medium">{d.specialty}</p>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><Clock className="w-3 h-3" /> {d.consultationDurationMinutes} min</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-brand-500 group-hover:translate-x-1 transition-all shrink-0" />
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}