import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Search, MapPin, Star, Stethoscope } from 'lucide-react';
import Badge from '../components/ui/Badge';
import ScrollReveal from '../components/ui/ScrollReveal';
import { getClinicImage } from '../utils/clinicImages';
import { motion } from 'framer-motion';

export default function Clinics() {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/clinics').then(r => setClinics(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = clinics.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.city.toLowerCase().includes(search.toLowerCase()) ||
    c.specialties.some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <section className="mesh-bg border-b border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">Find a Clinic</motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-lg text-slate-600 mb-8 max-w-2xl">Discover trusted healthcare providers in your area.</motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type="text" placeholder="Search clinics, cities, or specialties..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 shadow-soft" />
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <div key={i} className="h-72 bg-slate-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <Stethoscope className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="font-bold text-lg text-slate-900 mb-2">No clinics found</h3>
              <p className="text-slate-500">Try adjusting your search.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((c, i) => (
                <ScrollReveal key={c._id} delay={i * 0.05}>
                  <Link to={`/clinics/${c._id}`} className="block bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-large hover:-translate-y-1 transition-all group">
                    <div className="h-44 relative overflow-hidden">
                      <img src={getClinicImage(c)} alt={c.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2.5 py-1.5 rounded-lg text-sm font-bold text-slate-700 shadow-sm">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {c.rating.toFixed(1)}
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="font-bold text-lg text-slate-900 mb-1 group-hover:text-brand-600 transition-colors">{c.name}</h3>
                      <p className="flex items-center gap-1 text-sm text-slate-500 mb-4"><MapPin className="w-3.5 h-3.5" /> {c.area}, {c.city}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {c.specialties.slice(0, 3).map(s => <Badge key={s} variant="neutral">{s}</Badge>)}
                      </div>
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}