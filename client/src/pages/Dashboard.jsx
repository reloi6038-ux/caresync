import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome back, {user.fullName}</h1>
        <p className="text-slate-500 mb-8">This is your patient dashboard. Next, you will be able to see your appointments here.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-700">Upcoming Visits</h3>
            <p className="text-4xl font-bold text-brand-600 mt-2">0</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-700">Past Visits</h3>
            <p className="text-4xl font-bold text-slate-400 mt-2">0</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
