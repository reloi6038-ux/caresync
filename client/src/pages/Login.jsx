import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import { ShieldCheck, Star, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const schema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    try {
      setError('');
      const user = await login(data.email, data.password);
      const redirect = searchParams.get('redirect');
      if (redirect) return navigate(redirect);
      if (user.role === 'clinic_admin' || user.role === 'super_admin') navigate('/admin');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.');
    }
  };

  return (
    <div className="grid lg:grid-cols-2 min-h-[calc(100vh-64px)]">
      <div className="flex items-center justify-center p-8 bg-surface order-2 lg:order-1">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-extrabold text-2xl text-slate-900">CareSync</span>
          </div>

          <h1 className="font-display text-3xl font-extrabold text-slate-900 mb-2">Welcome back</h1>
          <p className="text-slate-600 mb-8">Sign in to manage your appointments.</p>

          {error && <div className="mb-6 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg">{error}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
              <input type="email" {...register('email')} placeholder="you@example.com" className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all" />
              {errors.email && <p className="text-rose-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
              <input type="password" {...register('password')} placeholder="••••••••" className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all" />
              {errors.password && <p className="text-rose-500 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <Button type="submit" loading={isSubmitting} size="lg" className="w-full">Sign in</Button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-8">
            Don't have an account? <Link to="/register" className="text-brand-600 font-semibold hover:underline">Create one</Link>
          </p>
        </motion.div>
      </div>

      <div className="hidden lg:flex relative bg-slate-900 overflow-hidden order-1 lg:order-2">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600/30 via-slate-900 to-cyan-900/30" />
        <div className="absolute top-20 right-20 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl" />
        <div className="relative flex flex-col justify-end p-16 text-white">
          <div className="flex items-center gap-1 mb-4">
            {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />)}
          </div>
          <h2 className="font-display text-4xl font-extrabold mb-4 leading-tight">Your health, on your schedule.</h2>
          <p className="text-lg text-slate-300">Access appointments, reschedule instantly, and manage every visit from one beautiful dashboard.</p>
        </div>
      </div>
    </div>
  );
}
