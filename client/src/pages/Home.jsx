import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import AnimatedCounter from '../components/ui/AnimatedCounter';
import ScrollReveal from '../components/ui/ScrollReveal';
import {
  ArrowRight, Star, Stethoscope, Calendar, Clock, ShieldCheck,
  MapPin, HeartPulse, Baby, Activity, Syringe, Sparkles, CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import { motion } from 'framer-motion';

const stats = [
  { value: 500, suffix: '+', label: 'Clinics Onboarded' },
  { value: 2000, suffix: '+', label: 'Verified Doctors' },
  { value: 50000, suffix: '+', label: 'Appointments Booked' },
  { value: 98, suffix: '%', label: 'Satisfaction Rate' },
];

const steps = [
  { icon: MapPin, title: 'Find a clinic', text: 'Browse trusted clinics in your city or filter by specialty.' },
  { icon: Stethoscope, title: 'Pick a doctor', text: 'View verified doctor profiles and real patient reviews.' },
  { icon: Calendar, title: 'Book a slot', text: 'Choose a time that works and get instant confirmation.' },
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
  { name: 'Tunde I.', role: 'Patient · Abuja', quote: 'Rescheduling used to be a phone call. Now it is three taps from my dashboard. The experience is so smooth.', stars: 5 },
  { name: 'Ngozi B.', role: 'Clinic Admin · Port Harcourt', quote: 'As a clinic admin, I see exactly who is coming in today and can mark visits complete in one click.', stars: 5 },
];

const faqs = [
  { q: 'Is CareSync a real clinic service?', a: 'No. CareSync is a fictional demo project built to showcase premium clinic booking and management for the Nigerian market.' },
  { q: 'Do I need an account to browse clinics?', a: 'No. You can browse clinics and view doctors and available slots without signing in. An account is only needed to book.' },
  { q: 'Can I cancel or reschedule after booking?', a: 'Yes. Every booking gives you a reference code, and you can manage it from your patient dashboard.' },
  { q: 'How does CareSync prevent double-booking?', a: 'A database-level unique constraint ensures two patients can never book the same doctor slot at the same time.' },
];

function FeatureCard({ icon: Icon, title, text, delay }) {
  return (
    <ScrollReveal delay={delay}>
      <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-brand-200 hover:shadow-medium transition-all duration-300 h-full group">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-50 to-brand-100 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
          <Icon className="w-6 h-6 text-brand-600" />
        </div>
        <h3 className="font-bold text-lg text-slate-900 mb-2">{title}</h3>
        <p className="text-slate-600 text-sm leading-relaxed">{text}</p>
      </div>
    </ScrollReveal>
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
  const [featured, setFeatured] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    api.get('/clinics').then(r => setFeatured(r.data.data.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div className="overflow-hidden">
      {/* ===== HERO ===== */}
      <section className="relative mesh-bg">
        <div className="absolute inset-0 grid-pattern pointer-events-none" />
        <div className="absolute top-20 right-10 w-96 h-96 bg-brand-200/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-cyan-200/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />

        <div className="max-w-7xl mx-auto px-6 pt-24 pb-32 relative">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-brand-100 shadow-sm mb-6"
              >
                <Sparkles className="w-4 h-4 text-brand-600" />
                <span className="text-sm font-semibold text-slate-700">Premium Clinic Management</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="font-display text-5xl md:text-6xl lg:text-7xl font-extrabold text-slate-900 leading-[1.05] tracking-tight mb-6"
              >
                Seamless care.<br />
                <span className="text-gradient">Synchronized.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-lg md:text-xl text-slate-600 leading-relaxed mb-10 max-w-xl"
              >
                Book appointments, manage your health, and connect with trusted clinics across Nigeria — all in one beautifully simple platform.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-wrap gap-3 mb-10"
              >
                <Link to="/clinics">
                  <Button size="lg">
                    Find a Clinic <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                {!user && (
                  <Link to="/register">
                    <Button variant="secondary" size="lg">Create Account</Button>
                  </Link>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="flex items-center gap-6 text-sm text-slate-600"
              >
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[0, 1, 2, 3].map(i => (
                      <div key={i} className="w-7 h-7 rounded-full border-2 border-white bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold">
                        {String.fromCharCode(65 + i)}
                      </div>
                    ))}
                  </div>
                  <span className="font-medium">Trusted by 50k+ patients</span>
                </div>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                  <span className="font-bold text-slate-900 ml-1">4.9</span>
                </div>
              </motion.div>
            </div>

            {/* Dashboard Preview Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="relative"
            >
              <div className="relative bg-white rounded-3xl border border-slate-200 shadow-large p-6 animate-float">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Next appointment</p>
                    <p className="font-bold text-slate-900">Dr. Adaeze Nwosu</p>
                  </div>
                  <Badge variant="success">Confirmed</Badge>
                </div>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="w-4 h-4 text-brand-600" />
                    <span className="text-slate-700">Monday, 14 December 2026</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="w-4 h-4 text-brand-600" />
                    <span className="text-slate-700">10:00 - 10:20 AM</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="w-4 h-4 text-brand-600" />
                    <span className="text-slate-700">Lekki Medical Centre</span>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-brand-50 to-cyan-50 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 mb-0.5">Reference</p>
                    <p className="font-mono font-bold text-brand-700">CS-4SXU3J25</p>
                  </div>
                  <CheckCircle2 className="w-8 h-8 text-brand-500" />
                </div>
              </div>

              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl border border-slate-200 shadow-medium p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Booked in</p>
                  <p className="font-bold text-slate-900">47 seconds</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((s, i) => (
              <ScrollReveal key={s.label} delay={i * 0.1}>
                <p className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-2">
                  <AnimatedCounter target={s.value} suffix={s.suffix} />
                </p>
                <p className="text-sm font-medium text-slate-500">{s.label}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-16">
              <Badge variant="brand" className="mb-4">How it works</Badge>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">Three steps to better care</h2>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">From search to confirmed appointment, CareSync makes booking effortless.</p>
            </div>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <ScrollReveal key={s.title} delay={i * 0.15}>
                <div className="relative bg-white p-8 rounded-2xl border border-slate-200 hover:shadow-medium transition-all h-full">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-brand-600 text-white flex items-center justify-center font-extrabold text-lg shadow-sm">
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <s.icon className="w-6 h-6 text-brand-600" />
                  </div>
                  <h3 className="font-bold text-xl text-slate-900 mb-2">{s.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{s.text}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED CLINICS ===== */}
      <section className="py-24 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <ScrollReveal>
            <div className="flex items-end justify-between mb-12">
              <div>
                <Badge variant="brand" className="mb-4">Featured</Badge>
                <h2 className="font-display text-4xl font-extrabold text-slate-900 tracking-tight">Clinics on CareSync</h2>
              </div>
              <Link to="/clinics" className="hidden md:inline-flex items-center gap-2 text-brand-600 font-semibold hover:text-brand-700 transition-colors">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-6">
            {featured.length === 0 ? (
              <div className="col-span-3 text-center text-slate-500 py-8">Loading clinics...</div>
            ) : featured.map((clinic, i) => (
              <ScrollReveal key={clinic._id} delay={i * 0.1}>
                <Link to={`/clinics/${clinic._id}`} className="block bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-large hover:-translate-y-1 transition-all duration-300 group">
                  <div className="h-32 bg-gradient-to-br from-brand-50 via-brand-100 to-cyan-50 p-6 flex items-start justify-between">
                    <div className="w-14 h-14 rounded-xl bg-white shadow-md flex items-center justify-center font-extrabold text-brand-600 text-xl">
                      {clinic.name.charAt(0)}
                    </div>
                    <div className="flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-sm font-bold text-slate-700">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {clinic.rating.toFixed(1)}
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-bold text-lg text-slate-900 mb-1 group-hover:text-brand-600 transition-colors">{clinic.name}</h3>
                    <p className="flex items-center gap-1 text-sm text-slate-500 mb-4"><MapPin className="w-3.5 h-3.5" /> {clinic.area}, {clinic.city}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {clinic.specialties.slice(0, 2).map(sp => <Badge key={sp} variant="neutral">{sp}</Badge>)}
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SPECIALTIES ===== */}
      <section className="py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-16">
              <h2 className="font-display text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Browse by specialty</h2>
              <p className="text-lg text-slate-600">Expert care for every stage of life.</p>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {specialties.map(({ icon: Icon, name }, i) => (
              <ScrollReveal key={name} delay={i * 0.05}>
                <Link to="/clinics" className="flex items-center gap-3 p-5 bg-white rounded-xl border border-slate-200 hover:border-brand-300 hover:shadow-medium transition-all group">
                  <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center group-hover:bg-brand-600 transition-colors">
                    <Icon className="w-5 h-5 text-brand-600 group-hover:text-white transition-colors" />
                  </div>
                  <span className="font-semibold text-slate-900 text-sm">{name}</span>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-24 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-16">
              <Badge variant="brand" className="mb-4">Testimonials</Badge>
              <h2 className="font-display text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Loved by patients and clinics</h2>
            </div>
          </ScrollReveal>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <ScrollReveal key={t.name} delay={i * 0.1}>
                <div className="bg-gradient-to-br from-slate-50 to-white p-8 rounded-2xl border border-slate-200 h-full flex flex-col">
                  <div className="flex gap-0.5 mb-4">
                    {[...Array(t.stars)].map((_, j) => <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                  </div>
                  <p className="text-slate-700 leading-relaxed flex-1 mb-6">"{t.quote}"</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-sm">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.role}</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-24 bg-surface">
        <div className="max-w-3xl mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-12">
              <h2 className="font-display text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Frequently asked</h2>
            </div>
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
                <p className="text-lg text-brand-100 mb-8 max-w-2xl mx-auto">Create a free account to book, reschedule, and manage every clinic visit in one place.</p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Link to="/register">
                    <Button size="lg" className="bg-white text-brand-700 hover:bg-brand-50">
                      Get Started Free <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                  <Link to="/clinics">
                    <Button variant="ghost" size="lg" className="text-white hover:bg-white/10 border border-white/20">
                      Browse Clinics
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
