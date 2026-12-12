import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Check, X, Search, Download, UserCircle, XSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminAppointments() {
  const [appts, setAppts] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  
  // CRM Drawer State
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientHistory, setPatientHistory] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const fetchAppts = async () => {
    setLoading(true);
    const params = filter ? `?status=${filter}` : '';
    const res = await api.get(`/admin/appointments${params}`);
    setAppts(res.data.data);
    setLoading(false);
  };

  useEffect(() => { fetchAppts(); }, [filter]);

  const handleAction = async (id, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this appointment?`)) return;
    await api.patch(`/admin/appointments/${id}/${action}`);
    fetchAppts();
  };

  const openPatientDrawer = async (patientId) => {
    setIsDrawerOpen(true);
    setSelectedPatient(null);
    setPatientHistory([]);
    try {
      const res = await api.get(`/admin/patients/${patientId}`);
      setSelectedPatient(res.data.data.patient);
      setPatientHistory(res.data.data.appointments);
    } catch {
      alert('Could not load patient details.');
      setIsDrawerOpen(false);
    }
  };

  const downloadCSV = () => {
    if (appts.length === 0) return;
    const headers = ['Reference', 'Date', 'Time', 'Patient Name', 'Patient Phone', 'Doctor', 'Status'];
    const rows = appts.map(a => {
      const date = new Date(a.startAt);
      return [
        a.reference,
        date.toLocaleDateString('en-GB'),
        date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        a.patient.fullName,
        a.patient.phone,
        a.doctor.fullName,
        a.status
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `caresync-appointments-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Appointments</h1>
          <p className="text-ink-500 text-sm mt-1">Manage your clinic's bookings.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={filter} onChange={e => setFilter(e.target.value)} className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-medium bg-white dark:bg-slate-900 text-ink-900">
            <option value="">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button onClick={downloadCSV} className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-ink-700 px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading...</div>
      ) : appts.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No appointments found.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-ink-500 uppercase text-xs font-bold">
              <tr>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Doctor</th>
                <th className="px-6 py-4">Reference</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {appts.map(a => {
                const date = new Date(a.startAt);
                const statusClass = a.status === 'confirmed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : a.status === 'completed' ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
                return (
                  <tr key={a._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-ink-900">{date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</div>
                      <div className="text-xs text-ink-500">{date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => openPatientDrawer(a.patient._id)} className="font-medium text-brand-600 hover:text-brand-800 hover:underline flex items-center gap-1.5 transition-colors">
                        <UserCircle className="w-4 h-4" /> {a.patient.fullName}
                      </button>
                      <div className="text-xs text-ink-500 mt-0.5 pl-5">{a.patient.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-ink-700">{a.doctor.fullName}</td>
                    <td className="px-6 py-4 font-mono text-xs text-ink-600">{a.reference}</td>
                    <td className="px-6 py-4"><span className={`px-2 py-1 rounded text-xs font-bold uppercase ${statusClass}`}>{a.status}</span></td>
                    <td className="px-6 py-4 text-right">
                      {a.status === 'confirmed' && (
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => handleAction(a._id, 'complete')} className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"><Check className="w-3 h-3" /> Complete</button>
                          <button onClick={() => handleAction(a._id, 'cancel')} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"><X className="w-3 h-3" /> Cancel</button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CRM Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsDrawerOpen(false)} className="fixed inset-0 bg-black/50 z-40" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-xl font-bold text-ink-900">Patient Profile</h2>
                <button onClick={() => setIsDrawerOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <XSquare className="w-6 h-6" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6">
                {!selectedPatient ? (
                  <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div></div>
                ) : (
                  <>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 rounded-full bg-brand-100 dark:bg-brand-900/50 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-2xl">
                        {selectedPatient.fullName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-ink-900">{selectedPatient.fullName}</h3>
                        <p className="text-sm text-ink-500">{selectedPatient.email}</p>
                        <p className="text-sm text-ink-500">{selectedPatient.phone}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
                        <p className="text-xs text-ink-500 font-semibold uppercase mb-1">Total Visits</p>
                        <p className="text-2xl font-bold text-ink-900">{patientHistory.length}</p>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
                        <p className="text-xs text-ink-500 font-semibold uppercase mb-1">Member Since</p>
                        <p className="text-lg font-bold text-ink-900">{new Date(selectedPatient.createdAt).getFullYear()}</p>
                      </div>
                    </div>

                    <h4 className="font-bold text-ink-900 mb-4">Appointment History</h4>
                    <div className="space-y-3">
                      {patientHistory.length === 0 ? (
                        <p className="text-sm text-ink-500">No past appointments at this clinic.</p>
                      ) : patientHistory.map(h => (
                        <div key={h._id} className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-3 rounded-lg flex justify-between items-center">
                          <div>
                            <p className="text-sm font-semibold text-ink-900">{h.doctor.fullName}</p>
                            <p className="text-xs text-ink-500">{new Date(h.startAt).toLocaleDateString('en-GB')}</p>
                          </div>
                          <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${h.status === 'completed' ? 'bg-green-100 text-green-700' : h.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-brand-100 text-brand-700'}`}>{h.status}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}