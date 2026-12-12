import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Search, MapPin, Star, Stethoscope, LayoutGrid, List, Clock, CheckCircle2 } from 'lucide-react';
import Badge from '../components/ui/Badge';
import ScrollReveal from '../components/ui/ScrollReveal';
import { getClinicImage } from '../utils/clinicImages';
import { motion, AnimatePresence } from 'framer-motion';

// --- Helper: Check if clinic is open right now in WAT ---
function isClinicOpenNow(clinic) {
  if (!clinic.openingHours) return false;
  const now = new Date();
  const watTime = new Date(now.getTime() + (60 * 60 * 1000)); // WAT = UTC+1
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = days[watTime.getUTCDay()];
  const hours = clinic.openingHours[today];
  
  if (!hours || hours.closed) return false;

  const currentMins = watTime.getUTCHours() * 60 + watTime.getUTCMinutes();
  const [openH, openM] = hours.open.split(':').map(Number);
  const [closeH, closeM] = hours.close.split(':').map(Number);
  const openMins = openH * 60 + openM;
  const closeMins = closeH * 60 + closeM;

  return currentMins >= openMins && currentMins <= closeMins;
}

// --- Helper: Doctor Avatar Stack ---
function DoctorAvatars({ doctors }) {
  if (!doctors || doctors.length === 0) return null;
  return (
    <div className="flex items-center gap-2 mt-4">
      <div className="flex -space-x-2">
        {doctors.map((d, i) => (
          <div key={i} className="w-7 h-7 rounded-full bg-brand-100 dark:bg-brand-900/50 border-2 border-white dark:border-slate-800 flex items-center justify-center text-brand-700 dark:text-brand-400 font-bold text-[10px] uppercase" title={d.fullName}>
            {d.fullName.split(' ').slice(-1)[0].charAt(0)}
          </div>
        ))}
      </div>
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
        {doctors.length > 1 ? `+${doctors.length - 1} doctors` : '1 doctor'}
      </span>
    </div>
  );
}

export default function Clinics() {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [openNow, setOpenNow] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  useEffect(() => {
    api.get('/clinics').then(r => setClinics(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = clinics.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase()) ||
      c.specialties.some(s => s.toLowerCase().includes(search.toLowerCase()));
    
    const matchesOpenNow = openNow ? isClinicOpenNow(c) : true;
    
    return matchesSearch && matchesOpenNow;
  });

  return (
    <div>
      {/* Header */}
      <section className="mesh-bg border-b border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl md:text-5xl font-extrabold text-ink-900 mb-4 tracking-tight">Find a Clinic</motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-lg text-ink-700 mb-8 max-w-2xl">Discover trusted healthcare providers in your area.</motion.p>
          
          <div className="flex flex-col md:flex-row gap-4 max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input type="text" placeholder="Search clinics, cities, or specialties..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-brand-500 shadow-soft text-ink-900" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-4 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Open Now Toggle */}
          <button 
            onClick={() => setOpenNow(!openNow)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${openNow ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-900/30 dark:border-brand-800 dark:text-brand-400' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'}`}
          >
            <Clock className="w-4 h-4" />
            Open Now
            {openNow && <CheckCircle2 className="w-4 h-4 ml-1" />}
          </button>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 shadow-sm text-brand-600' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`} aria-label="Grid view">
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 shadow-sm text-brand-600' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`} aria-label="List view">
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-12 bg-surface min-h-[50vh]">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <div key={i} className="h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <Stethoscope className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <h3 className="font-bold text-lg text-ink-900 mb-2">No clinics found</h3>
              <p className="text-ink-500">Try adjusting your search or turn off the "Open Now" filter.</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {viewMode === 'grid' ? (
                // --- GRID VIEW ---
                <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filtered.map((c, i) => (
                    <ScrollReveal key={c._id} delay={i * 0.05}>
                      <Link to={`/clinics/${c._id}`} className="block h-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-large hover:-translate-y-1 transition-all group">
                        <div className="h-44 relative overflow-hidden">
                          <img src={getClinicImage(c)} alt={c.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                          <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2.5 py-1.5 rounded-lg text-sm font-bold text-slate-700 shadow-sm">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {c.rating.toFixed(1)}
                          </div>
                        </div>
                        <div className="p-6">
                          <h3 className="font-bold text-lg text-ink-900 mb-1 group-hover:text-brand-600 transition-colors">{c.name}</h3>
                          <p className="flex items-center gap-1 text-sm text-ink-500 mb-2"><MapPin className="w-3.5 h-3.5" /> {c.area}, {c.city}</p>
                          
                          <DoctorAvatars doctors={c.doctorPreview} />

                          <div className="flex flex-wrap gap-1.5 mt-4">
                            {c.specialties.slice(0, 2).map(s => <Badge key={s} variant="neutral">{s}</Badge>)}
                          </div>
                        </div>
                      </Link>
                    </ScrollReveal>
                  ))}
                </motion.div>
              ) : (
                // --- LIST VIEW ---
                <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-4 max-w-4xl mx-auto">
                  {filtered.map((c, i) => (
                    <ScrollReveal key={c._id} delay={i * 0.05}>
                      <Link to={`/clinics/${c._id}`} className="flex flex-col sm:flex-row items-center gap-6 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-md transition-all group">
                        <div className="w-full sm:w-48 h-32 rounded-xl overflow-hidden shrink-0 relative">
                          <img src={getClinicImage(c)} alt={c.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
                        </div>
                        <div className="flex-1 text-center sm:text-left">
                          <h3 className="font-bold text-xl text-ink-900 mb-1 group-hover:text-brand-600 transition-colors">{c.name}</h3>
                          <p className="flex items-center justify-center sm:justify-start gap-1 text-sm text-ink-500 mb-2"><MapPin className="w-4 h-4" /> {c.area}, {c.city}</p>
                          <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start mb-3">
                            {c.specialties.slice(0, 3).map(s => <Badge key={s} variant="neutral">{s}</Badge>)}
                          </div>
                          <div className="flex justify-center sm:justify-start">
                             <DoctorAvatars doctors={c.doctorPreview} />
                          </div>
                        </div>
                        <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-4 w-full sm:w-auto mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-slate-800 sm:pl-6">
                          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {c.rating.toFixed(1)}
                          </div>
                          <span className="text-brand-600 font-semibold text-sm group-hover:underline">View &rarr;</span>
                        </div>
                      </Link>
                    </ScrollReveal>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </section>
    </div>
  );
}