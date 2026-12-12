import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Calendar, CheckCircle, XCircle, Stethoscope, Users, TrendingUp, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
      <Icon className="w-5 h-5" />
    </div>
    <p className="text-3xl font-extrabold text-ink-900">{value}</p>
    <p className="text-sm text-ink-500 font-medium">{label}</p>
  </div>
);

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [topDoctors, setTopDoctors] = useState([]);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data.data)).catch(() => {});
    // Simulate a lightweight analytics fetch (we use existing appointments data)
    api.get('/admin/appointments').then(r => {
      const counts = {};
      r.data.data.forEach(a => {
        const name = a.doctor.fullName;
        counts[name] = (counts[name] || 0) + 1;
      });
      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4);
      const max = sorted[0] ? sorted[0][1] : 1;
      setTopDoctors(sorted.map(([name, count]) => ({ name, count, pct: (count / max) * 100 })));
    }).catch(() => {});
  }, []);

  if (!stats) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <h1 className="text-2xl font-bold text-ink-900 mb-1">Overview</h1>
      <p className="text-ink-500 mb-8">A snapshot of your clinic's activity.</p>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard label="Today's Appointments" value={stats.todayCount} icon={Calendar} color="bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400" />
        <StatCard label="Upcoming" value={stats.upcomingCount} icon={TrendingUp} color="bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400" />
        <StatCard label="Active Doctors" value={stats.doctorsActive} icon={Stethoscope} color="bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" />
        <StatCard label="Completed" value={stats.completedCount} icon={CheckCircle} color="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" />
        <StatCard label="Cancelled" value={stats.cancelledCount} icon={XCircle} color="bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400" />
        <StatCard label="Total Patients" value={stats.patientCount} icon={Users} color="bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Welcome Card */}
        <div className="bg-gradient-to-br from-brand-600 to-brand-900 text-white p-8 rounded-2xl shadow-lg flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold mb-2">Welcome to CareSync Admin</h2>
            <p className="text-brand-100 text-sm max-w-sm">
              Use the sidebar to manage your doctors, view incoming appointments, and configure weekly schedules. All actions are scoped to your clinic.
            </p>
          </div>
          <div className="mt-6 flex items-center gap-2 text-brand-200 text-xs font-semibold uppercase tracking-wider">
            <ShieldCheckIcon /> Secure Admin Access
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="font-bold text-ink-900 mb-4 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-brand-600" /> Top Doctors by Appointments</h3>
          {topDoctors.length === 0 ? (
             <p className="text-sm text-ink-500 py-8 text-center">Not enough data to generate chart yet.</p>
          ) : (
            <div className="space-y-4">
              {topDoctors.map((doc, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs font-semibold mb-1 text-ink-700">
                    <span>{doc.name}</span>
                    <span>{doc.count} bookings</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${doc.pct}%` }} transition={{ duration: 1, delay: i * 0.1 }} className="bg-brand-500 h-2 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function ShieldCheckIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>;
}