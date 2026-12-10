import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Check, X, Search, MessageSquarePlus } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminAppointments() {
  const [appts, setAppts] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [noteModal, setNoteModal] = useState(null);
  const [noteText, setNoteText] = useState('');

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

  const openNoteModal = (appt) => {
    setNoteModal(appt);
    setNoteText(appt.adminNotes?.text || '');
  };

  const saveNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    await api.patch(`/admin/appointments/${noteModal._id}/notes`, { text: noteText });
    setNoteModal(null);
    setNoteText('');
    fetchAppts();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your clinic's bookings.</p>
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium bg-white">
          <option value="">All Statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading...</div>
      ) : appts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No appointments found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-soft overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold">
              <tr>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Doctor</th>
                <th className="px-6 py-4">Reference</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appts.map(a => {
                const date = new Date(a.startAt);
                const statusClass = a.status === 'confirmed' ? 'bg-green-100 text-green-700' : a.status === 'completed' ? 'bg-slate-100 text-slate-700' : 'bg-red-100 text-red-700';
                return (
                  <tr key={a._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</div>
                      <div className="text-xs text-slate-500">{date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{a.patient.fullName}</div>
                      <div className="text-xs text-slate-500">{a.patient.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-700">{a.doctor.fullName}</td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-600">
                      {a.reference}
                      {a.adminNotes?.text && (
                        <div className="mt-1 text-[10px] text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded border border-brand-200">NOTE</div>
                      )}
                    </td>
                    <td className="px-6 py-4"><span className={`px-2 py-1 rounded text-xs font-bold uppercase ${statusClass}`}>{a.status}</span></td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-wrap gap-2 justify-end">
                        <button onClick={() => openNoteModal(a)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"><MessageSquarePlus className="w-3 h-3" /> Note</button>
                        {a.status === 'confirmed' && (
                          <>
                            <button onClick={() => handleAction(a._id, 'complete')} className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"><Check className="w-3 h-3" /> Complete</button>
                            <button onClick={() => handleAction(a._id, 'cancel')} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"><X className="w-3 h-3" /> Cancel</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {noteModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6">
            <h2 className="text-xl font-bold mb-2">Non-Clinical Note</h2>
            <p className="text-sm text-slate-500 mb-4">Appointment {noteModal.reference}</p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-xs text-amber-800">
              <strong>Logistics only.</strong> Do not include diagnoses, prescriptions, or test results.
            </div>
            <form onSubmit={saveNote}>
              <textarea
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                rows={5}
                maxLength={1000}
                placeholder="e.g., Please bring your insurance card next visit."
                className="w-full px-4 py-3 border rounded-lg mb-2"
              />
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-slate-500">{noteText.length}/1000</span>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setNoteModal(null)} className="flex-1 bg-slate-100 hover:bg-slate-200 py-2.5 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="flex-1 bg-brand-600 hover:bg-brand-500 text-white py-2.5 rounded-lg font-semibold">Save Note</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}