import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Calendar, CheckCircle, XCircle, Stethoscope, Users, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
      <Icon className="w-5 h-5" />
    </div>
    <p className="text-3xl font-extrabold text-slate-900">{value}</p>
    <p className="text-sm text-slate-500 font-medium">{label}</p>
  </div>
);

export default function AdminOverview() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data.data));
  }, []);

  if (!stats) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Overview</h1>
      <p className="text-slate-500 mb-8">A snapshot of your clinic's activity.</p>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard label="Today's Appointments" value={stats.todayCount}    icon={Calendar}    color="bg-brand-50 text-brand-600" />
        <StatCard label="Upcoming"             value={stats.upcomingCount} icon={TrendingUp}  color="bg-green-50 text-green-600" />
        <StatCard label="Active Doctors"       value={stats.doctorsActive} icon={Stethoscope} color="bg-purple-50 text-purple-600" />
        <StatCard label="Completed"            value={stats.completedCount} icon={CheckCircle} color="bg-slate-100 text-slate-600" />
        <StatCard label="Cancelled"            value={stats.cancelledCount} icon={XCircle}     color="bg-red-50 text-red-600" />
        <StatCard label="Total Patients"       value={stats.patientCount}  icon={Users}       color="bg-blue-50 text-blue-600" />
      </div>

      <div className="bg-gradient-to-br from-brand-600 to-brand-900 text-white p-8 rounded-2xl shadow-lg">
        <h2 className="text-xl font-bold mb-2">Welcome to CareSync Admin</h2>
        <p className="text-brand-100 max-w-2xl">
          Use the sidebar to manage your doctors, view incoming appointments,
          and configure weekly schedules. All actions are scoped to your clinic.
        </p>
      </div>
    </motion.div>
  );
}
