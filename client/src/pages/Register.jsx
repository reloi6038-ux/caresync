import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const schema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(10, 'Enter a valid phone'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export default function Register() {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    try { setError(''); await authRegister(data); navigate('/dashboard'); }
    catch (err) { setError(err.response?.data?.message || 'Registration failed.'); }
  };

  const perks = ['Book appointments in seconds', 'Manage your medical history', 'Get instant confirmations', '24/7 secure access'];

  return (
    <div className="grid lg:grid-cols-2 min-h-[calc(100vh-64px)]">
      <div className="flex items-center justify-center p-8 bg-surface order-2">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          
          {/* CONSISTENT LOGO */}
          <Link to="/" className="flex items-center gap-2.5 mb-8 group w-fit">
            <img src="/logo.svg" alt="CareSync" className="w-10 h-10 group-hover:scale-105 transition-transform" />
            <span className="font-display font-extrabold text-2xl text-slate-900">CareSync</span>
          </Link>

          <h1 className="font-display text-3xl font-extrabold text-slate-900 mb-2">Create your account</h1>
          <p className="text-slate-600 mb-8">Join thousands of patients booking smarter.</p>

          {error && <div className="mb-6 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg">{error}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name</label><input {...register('fullName')} autoComplete="name" placeholder="John Doe" className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500" />{errors.fullName && <p className="text-rose-500 text-xs mt-1">{errors.fullName.message}</p>}</div>
            <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label><input type="email" {...register('email')} autoComplete="email" placeholder="you@example.com" className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500" />{errors.email && <p className="text-rose-500 text-xs mt-1">{errors.email.message}</p>}</div>
            <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone</label><input type="tel" {...register('phone')} autoComplete="tel" placeholder="+234 800 000 0000" className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500" />{errors.phone && <p className="text-rose-500 text-xs mt-1">{errors.phone.message}</p>}</div>
            <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label><input type="password" {...register('password')} autoComplete="new-password" placeholder="Minimum 8 characters" className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500" />{errors.password && <p className="text-rose-500 text-xs mt-1">{errors.password.message}</p>}</div>
            <Button type="submit" loading={isSubmitting} size="lg" className="w-full mt-2">Create Account</Button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-8">
            Already have an account? <Link to="/login" className="text-brand-600 font-semibold hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>

      {/* RIGHT SIDE VISUAL WITH UNSPLASH IMAGE */}
      <div className="hidden lg:flex relative bg-slate-900 overflow-hidden order-1">
        <img 
          src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=1200" 
          alt="Doctor with patient" 
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
        
        <div className="relative flex flex-col justify-end p-16 text-white z-10">
          <h2 className="font-display text-4xl font-extrabold mb-6 leading-tight">Book with confidence.</h2>
          <ul className="space-y-4">
            {perks.map(p => (
              <li key={p} className="flex items-center gap-3 text-lg text-slate-200">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" /> {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}