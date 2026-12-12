import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import AnimatedCounter from '../components/ui/AnimatedCounter';
import ScrollReveal from '../components/ui/ScrollReveal';
import { getClinicImage } from '../utils/clinicImages';
import {
  ArrowRight, Star, Stethoscope, Calendar, Clock, ShieldCheck,
  MapPin, HeartPulse, Baby, Activity, Syringe, Sparkles, CheckCircle2,
  ChevronDown, Search, X, ActivitySquare, PlusSquare
} from 'lucide-react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';

const marqueeItems = [
  { type: 'stat', value: '500+', label: 'Clinics Onboarded' },
  { type: 'logo', name: 'Lekki Medical', icon: PlusSquare },
  { type: 'stat', value: '2,000+', label: 'Verified Doctors' },
  { type: 'logo', name: 'Ikeja Health', icon: ActivitySquare },
  { type: 'stat', value: '50,000+', label: 'Appointments Booked' },
  { type: 'logo', name: 'Wuse Specialist', icon: HeartPulse },
  { type: 'stat', value: '98%', label: 'Satisfaction Rate' },
  { type: 'logo', name: 'Bodija Hub', icon: ShieldCheck },
];

const specialties = [
  { icon: Stethoscope, name: 'General Practice' },
  { icon: Baby, name: 'Pediatrics' },
  { icon: HeartPulse, name: 'Cardiology' },
  { icon: Activity, name: 'Internal Medicine' },
  { icon: Syringe, name: 'Dermatology' },
  { icon: ShieldCheck, name: 'Gynaecology' },
];

const testimonials = [
  { name: 'Adaeze O.', role: 'Patient · Lagos', quote: 'Booked an appointment with a pediatrician in under two minutes. No more calling three clinics to compare availability.', stars: 5 },
  { name: 'Tunde I.', role: 'Patient · Abuja', quote: 'Rescheduling used to be a phone call I would forget. Now it is three taps from my dashboard, and the new reference is instant.', stars: 5 },
  { name: 'Ngozi B.', role: 'Clinic Admin · Port Harcourt', quote: 'As a clinic admin, I see exactly who is coming in today and can mark visits complete in one click. Clean and predictable.', stars: 5 },
  { name: 'Ibrahim M.', role: 'Patient · Kano', quote: 'The interface is incredibly fast. It works perfectly on my phone even when my network is slow.', stars: 5 },
];

const faqs = [
  { q: 'Is CareSync a real clinic service?', a: 'No. CareSync is a fictional demo project built to showcase premium clinic booking.' },
  { q: 'Do I need an account to browse clinics?', a: 'No. You can browse clinics without signing in. An account is only needed to book.' },
  { q: 'Can I cancel or reschedule after booking?', a: 'Yes. Every booking gives you a reference code you can manage from your dashboard.' },
  { q: 'How does CareSync prevent double-booking?', a: 'A database-level unique constraint ensures two patients cannot book the same slot.' },
];

const trendingBadges = ['🔥 Trending', '✨ New', '⭐ Top Rated'];

function ClinicCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
      <div className="h-44 bg-slate-200" />
      <div className="p-6 space-y-3">
        <div className="h-5 bg-slate-200 rounded w-3/4" />
        <div className="h-4 bg-slate-200 rounded w-1/2" />
        <div className="flex gap-2 pt-2">
          <div className="h-6 bg-slate-200 rounded-full w-16" />
          <div className="h-6 bg-slate-200 rounded-full w-16" />
        </div>
      </div>
    </div>
  );
}

function FAQItem({ q, a, isOpen, onClick }) {
  return (
    <div className="border border-slate-200 rounded-xl bg-white overflow-hidden transition-shadow hover:shadow-sm">
      <button onClick={onClick} className="w-full px-6 py-5 flex items-center justify-between text-left font-semibold text-slate-900 hover:bg-slate-50 transition-colors">
        <span>{q}</span>
        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && <div className="px-6 pb-5 text-slate-600 text-sm leading-relaxed">{a}</div>}
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const heroRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const springConfig = { damping: 25, stiffness: 150 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const glowX = useTransform(smoothX, [-0.5, 0.5], [-100, 100]);
  const glowY = useTransform(smoothY, [-0.5, 0.5], [-100, 100]);

  useEffect(() => {
    setIsLoading(true);
    api.get('/clinics')
      .then(r => setFeatured(r.data.data.slice(0, 3)))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    const timer = setTimeout(() => {
      api.get(`/clinics?q=${encodeURIComponent(searchQuery)}`)
        .then(r => { setSearchResults(r.data.data.slice(0, 4)); setIsSearching(false); })
        .catch(() => setIsSearching(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleMouseMove = (e) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => { mouseX.set(0); mouseY.set(0); };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/clinics?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowDropdown(false);
    }
  };

  return (
    <div className="overflow-hidden">
      {/* ===== HERO SECTION ===== */}
      <section ref={heroRef} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} className="relative bg-slate-50 dark:bg-slate-950 pt-20 pb-32 overflow-hidden">
        <motion.div style={{ x: glowX, y: glowY }} className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-brand-300/30 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-white dark:from-slate-950 via-brand-50/30 dark:via-brand-950/20 to-slate-50 dark:to-slate-950 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-brand-100 shadow-sm mb-6">
                <Sparkles className="w-4 h-4 text-brand-600" />
                <span className="text-sm font-semibold text-slate-800">Premium Clinic Management</span>
              </motion.div>
              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="font-display text-5xl md:text-6xl lg:text-7xl font-extrabold text-slate-900 leading-tight tracking-tight mb-6">
                Seamless care.<br />
                <span className="text-gradient">Synchronized.</span>
              </motion.h1>
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="text-lg md:text-xl text-slate-700 leading-relaxed mb-8 max-w-xl">
                Book appointments, manage your health, and connect with trusted clinics across Nigeria.
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }} className="relative max-w-md mb-10 z-50">
                <form onSubmit={handleSearchSubmit} className="relative flex items-center bg-white rounded-2xl shadow-medium border border-slate-200 p-2 focus-within:ring-2 focus-within:ring-brand-500 transition-all">
                  <Search className="w-5 h-5 text-slate-400 ml-3" />
                  <input type="text" placeholder="Search clinic, area, or specialty..." value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setShowDropdown(true); }} onFocus={() => setShowDropdown(true)} className="flex-1 px-4 py-3 bg-transparent border-none focus:outline-none text-slate-900 placeholder:text-slate-400" />
                  {searchQuery && <button type="button" onClick={() => setSearchQuery('')} className="p-2 text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>}
                  <Button type="submit" className="hidden sm:flex">Search</Button>
                </form>
                {showDropdown && searchQuery.trim().length >= 2 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50">
                    {isSearching ? (
                      <div className="p-4 text-center text-sm text-slate-500">Searching...</div>
                    ) : searchResults.length > 0 ? (
                      <ul className="divide-y divide-slate-50">
                        {searchResults.map(clinic => (
                          <li key={clinic._id}>
                            <Link to={`/clinics/${clinic._id}`} className="flex items-center gap-3 p-3 hover:bg-slate-50 transition-colors">
                              <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center text-brand-600 font-bold text-xs">{clinic.name.charAt(0)}</div>
                              <div>
                                <div className="font-semibold text-slate-900 text-sm">{clinic.name}</div>
                                <div className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3"/> {clinic.area}, {clinic.city}</div>
                              </div>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="p-4 text-center text-sm text-slate-500">No clinics found matching "{searchQuery}"</div>
                    )}
                  </div>
                )}
              </motion.div>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.4 }} className="flex items-center gap-6 text-sm text-slate-700">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">{[0, 1, 2, 3].map(i => (<div key={i} className="w-7 h-7 rounded-full border-2 border-white bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold">{String.fromCharCode(65 + i)}</div>))}</div>
                  <span className="font-medium">Trusted by 50k+ patients</span>
                </div>
                <div className="flex items-center gap-1">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}<span className="font-bold text-slate-900 ml-1">4.9</span></div>
              </motion.div>
            </div>

            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.3 }} className="relative" style={{ perspective: 1000 }}>
              <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="relative rounded-3xl overflow-hidden shadow-large aspect-[4/3] group">
                <img src="https://images.unsplash.com/photo-1638202993928-7267aad84c31?auto=format&fit=crop&q=80&w=600" alt="Doctor consulting a patient" className="w-full h-full object-cover transition-transform duration-700" loading="eager" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent pointer-events-none" />
              </motion.div>
              <motion.div style={{ x: useTransform(smoothX, [-0.5, 0.5], [-15, 15]), y: useTransform(smoothY, [-0.5, 0.5], [-15, 15]) }} className="absolute -bottom-6 -left-6 bg-white rounded-2xl border border-slate-100 shadow-xl p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center"><CheckCircle2 className="w-6 h-6 text-emerald-600" /></div>
                <div><p className="text-xs font-medium text-slate-500 mb-0.5">Average booking time</p><p className="text-xl font-extrabold text-slate-900">47 seconds</p></div>
              </motion.div>
              <motion.div style={{ x: useTransform(smoothX, [-0.5, 0.5], [15, -15]), y: useTransform(smoothY, [-0.5, 0.5], [15, -15]) }} className="absolute -top-6 -right-6 bg-white rounded-2xl border border-slate-100 shadow-xl p-4 flex items-center gap-3">
                <div className="flex -space-x-1">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}</div>
                <div><p className="text-sm font-bold text-slate-900">4.9 Rating</p><p className="text-xs text-slate-500">2,000+ reviews</p></div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== INFINITE MARQUEE STATS SECTION ===== */}
      <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-10 overflow-hidden marquee-container">
        <div className="relative flex overflow-x-hidden">
          <div className="animate-marquee flex whitespace-nowrap items-center gap-16 px-8">
            {[...marqueeItems, ...marqueeItems].map((item, index) => {
              if (item.type === 'stat') {
                return (
                  <div key={index} className="flex items-baseline gap-3">
                    <span className="text-4xl font-extrabold text-slate-900 tracking-tight">{item.value}</span>
                    <span className="text-sm font-medium text-slate-500">{item.label}</span>
                  </div>
                );
              } else {
                const Icon = item.icon;
                return (
                  <div key={index} className="flex items-center gap-2 text-slate-300">
                    <Icon className="w-6 h-6" />
                    <span className="text-xl font-bold font-display tracking-tight">{item.name}</span>
                  </div>
                );
              }
            })}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS (Bento Box) ===== */}
      <section className="py-24 bg-surface dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-16">
              <Badge variant="brand" className="mb-4">How it works</Badge>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">Three steps to better care</h2>
              <p className="text-lg text-slate-700 max-w-2xl mx-auto">From search to confirmed appointment, CareSync makes booking effortless.</p>
            </div>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-6">
            <ScrollReveal delay={0.1} className="md:col-span-2">
              <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-3xl border border-slate-200 dark:border-slate-800 hover:shadow-medium transition-all h-full relative overflow-hidden group">
                <div className="relative z-10 md:w-1/2">
                  <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center font-extrabold text-lg mb-6 shadow-sm">01</div>
                  <h3 className="font-bold text-2xl text-slate-900 mb-3">Find a clinic</h3>
                  <p className="text-slate-600 leading-relaxed">Browse trusted clinics in your city or filter by specialty. Compare ratings and find the right care for you.</p>
                </div>
                <div className="absolute right-0 bottom-0 top-0 w-1/2 hidden md:flex items-center justify-center p-8">
                  <div className="w-full bg-slate-50 rounded-2xl border border-slate-200 p-4 shadow-sm transform translate-x-8 translate-y-8 group-hover:translate-x-4 group-hover:translate-y-4 transition-transform duration-500">
                    <div className="flex items-center gap-2 bg-white rounded-lg p-2 border border-slate-200 mb-2">
                      <Search className="w-4 h-4 text-slate-400" />
                      <div className="h-2 w-24 bg-slate-200 rounded-full" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-100 shadow-sm">
                        <div className="w-6 h-6 rounded bg-brand-100 text-brand-600 flex items-center justify-center text-[10px] font-bold">L</div>
                        <div className="h-2 w-20 bg-slate-200 rounded-full" />
                      </div>
                      <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-100 shadow-sm">
                        <div className="w-6 h-6 rounded bg-brand-100 text-brand-600 flex items-center justify-center text-[10px] font-bold">I</div>
                        <div className="h-2 w-16 bg-slate-200 rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.2} className="md:row-span-2">
              <div className="bg-white p-8 md:p-10 rounded-3xl border border-slate-200 hover:shadow-medium transition-all h-full flex flex-col relative overflow-hidden group">
                <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center font-extrabold text-lg mb-6 shadow-sm">02</div>
                <h3 className="font-bold text-2xl text-slate-900 mb-3">Pick a doctor</h3>
                <p className="text-slate-600 leading-relaxed mb-8">View verified doctor profiles and real patient reviews.</p>
                <div className="mt-auto bg-slate-50 rounded-2xl border border-slate-200 p-4 group-hover:-translate-y-2 transition-transform duration-500">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-lg">A</div>
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-sm text-slate-900">Dr. Adaeze</span>
                        <CheckCircle2 className="w-4 h-4 text-brand-500" />
                      </div>
                      <span className="text-xs text-brand-600 font-medium">General Practice</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-2 w-full bg-slate-200 rounded-full" />
                    <div className="h-2 w-2/3 bg-slate-200 rounded-full" />
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.3} className="md:col-span-2">
              <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-3xl border border-slate-200 dark:border-slate-800 hover:shadow-medium transition-all h-full relative overflow-hidden group">
                <div className="relative z-10 md:w-1/2">
                  <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center font-extrabold text-lg mb-6 shadow-sm">03</div>
                  <h3 className="font-bold text-2xl text-slate-900 mb-3">Book a slot</h3>
                  <p className="text-slate-600 leading-relaxed">Choose a time that works and get instant confirmation.</p>
                </div>
                <div className="absolute right-0 bottom-0 top-0 w-1/2 hidden md:flex items-center justify-center p-8">
                  <div className="w-full bg-slate-50 rounded-2xl border border-slate-200 p-4 shadow-sm transform translate-x-8 translate-y-8 group-hover:translate-x-4 group-hover:translate-y-4 transition-transform duration-500">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-white border border-slate-200 rounded-lg p-2 text-center shadow-sm">
                        <div className="h-2 w-8 bg-slate-200 rounded-full mx-auto" />
                      </div>
                      <div className="bg-brand-600 border border-brand-600 rounded-lg p-2 text-center shadow-sm">
                        <div className="h-2 w-8 bg-white/50 rounded-full mx-auto" />
                      </div>
                      <div className="bg-white border border-slate-200 rounded-lg p-2 text-center shadow-sm">
                        <div className="h-2 w-8 bg-slate-200 rounded-full mx-auto" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ===== FEATURED CLINICS ===== */}
      <section className="py-24 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <ScrollReveal>
            <div className="flex items-end justify-between mb-12">
              <div><Badge variant="brand" className="mb-4">Featured</Badge><h2 className="font-display text-4xl font-extrabold text-slate-900 tracking-tight">Clinics on CareSync</h2></div>
              <Link to="/clinics" className="hidden md:inline-flex items-center gap-2 text-brand-600 font-semibold hover:text-brand-700 transition-colors">View all <ArrowRight className="w-4 h-4" /></Link>
            </div>
          </ScrollReveal>
          <div className="grid md:grid-cols-3 gap-6">
            {isLoading ? (
              <><ClinicCardSkeleton /><ClinicCardSkeleton /><ClinicCardSkeleton /></>
            ) : (
              featured.map((clinic, i) => (
                <ScrollReveal key={clinic._id} delay={i * 0.1}>
                  <div className="relative bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-large transition-all duration-300 group">
                    <Link to={"/clinics/" + clinic._id} className="block">
                      <div className="h-44 relative overflow-hidden bg-slate-100">
                        <img src={getClinicImage(clinic)} alt={clinic.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-700 shadow-sm z-10">
                          {trendingBadges[i % trendingBadges.length]}
                        </div>
                        <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2.5 py-1.5 rounded-lg text-sm font-bold text-slate-700 shadow-sm z-10">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {clinic.rating.toFixed(1)}
                        </div>
                      </div>
                      <div className="p-6 pb-20">
                        <h3 className="font-bold text-lg text-slate-900 mb-1 group-hover:text-brand-600 transition-colors">{clinic.name}</h3>
                        <p className="flex items-center gap-1 text-sm text-slate-500 mb-4"><MapPin className="w-3.5 h-3.5" /> {clinic.area}, {clinic.city}</p>
                        <div className="flex flex-wrap gap-1.5">{clinic.specialties.slice(0, 2).map(sp => <Badge key={sp} variant="neutral">{sp}</Badge>)}</div>
                      </div>
                    </Link>
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-100 translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex gap-2 z-20">
                      <Button onClick={() => navigate(`/clinics/${clinic._id}`)} variant="secondary" size="sm" className="flex-1 text-xs">View Doctors</Button>
                      <Button onClick={() => navigate(`/clinics/${clinic._id}`)} variant="primary" size="sm" className="flex-1 text-xs">Book Now</Button>
                    </div>
                  </div>
                </ScrollReveal>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ===== SPECIALTIES ===== */}
      <section className="py-24 bg-surface dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-16">
              <Badge variant="brand" className="mb-4">Specialties</Badge>
              <h2 className="font-display text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Browse by specialty</h2>
              <p className="text-lg text-slate-700">Expert care for every stage of life.</p>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-6xl mx-auto">
            {specialties.map(({ icon: Icon, name }, i) => (
              <ScrollReveal key={name} delay={i * 0.05}>
                <Link
                  to={`/clinics?specialty=${encodeURIComponent(name)}`}
                  className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-medium transition-all duration-300 group relative overflow-hidden h-full"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <motion.div
                    whileHover={{ y: -4, scale: 1.1, rotate: [0, -5, 5, 0] }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    className="w-14 h-14 rounded-2xl bg-brand-50 flex items-center justify-center mb-4 group-hover:bg-brand-600 transition-colors duration-300 relative z-10 shadow-sm"
                  >
                    <Icon className="w-6 h-6 text-brand-600 group-hover:text-white transition-colors duration-300" />
                  </motion.div>
                  <span className="font-semibold text-slate-900 text-sm text-center relative z-10 group-hover:text-brand-700 transition-colors">{name}</span>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS (Marquee) ===== */}
      <section className="py-24 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 overflow-hidden marquee-container">
        <div className="max-w-7xl mx-auto px-6 mb-16">
          <ScrollReveal>
            <div className="text-center">
              <Badge variant="brand" className="mb-4">Testimonials</Badge>
              <h2 className="font-display text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Loved by patients and clinics</h2>
            </div>
          </ScrollReveal>
        </div>
        
        <div className="relative flex overflow-x-hidden">
          {/* The marquee content is duplicated to create a seamless loop */}
          <div className="animate-marquee flex whitespace-nowrap gap-6 px-4" style={{ animationDuration: '40s' }}>
            {[...testimonials, ...testimonials].map((t, i) => (
              <div key={i} className="w-[320px] md:w-[400px] shrink-0 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col whitespace-normal hover:shadow-md transition-shadow cursor-default">
                <div className="flex gap-0.5 mb-4">
                  {[...Array(t.stars)].map((_, j) => <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-slate-700 leading-relaxed flex-1 mb-6 text-sm md:text-base">"{t.quote}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100 mt-auto">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-sm shrink-0">{t.name.charAt(0)}</div>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-24 bg-surface dark:bg-slate-950">
        <div className="max-w-3xl mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-12"><h2 className="font-display text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Frequently asked</h2></div>
          </ScrollReveal>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <FAQItem key={i} q={faq.q} a={faq.a} isOpen={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <ScrollReveal>
            <div className="relative bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 rounded-3xl p-12 md:p-16 overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-400/20 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl" />
              <div className="relative text-center">
                <h2 className="font-display text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">Ready when you are.</h2>
                <p className="text-lg text-brand-100 mb-8 max-w-2xl mx-auto">Create a free account to book, reschedule, and manage every clinic visit.</p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Link to="/register"><Button variant="white" size="lg">Get Started Free <ArrowRight className="w-5 h-5" /></Button></Link>
                  <Link to="/clinics"><Button variant="ghost" size="lg" className="text-white hover:bg-white/10 border border-white/20">Browse Clinics</Button></Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}