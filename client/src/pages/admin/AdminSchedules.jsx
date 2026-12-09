import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Plus, Trash2, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function AdminSchedules() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [schedules, setSchedules] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ weekday: 'monday', startTime: '09:00', endTime: '13:00' });

  useEffect(() => {
    api.get('/admin/doctors').then(r => {
      setDoctors(r.data.data);
      if (r.data.data.length > 0) setSelectedDoctor(r.data.data[0]._id);
    });
  }, []);

  const fetchSchedules = async () => {
    if (!selectedDoctor) return;
    const res = await api.get(`/admin/doctors/${selectedDoctor}/schedules`);
    setSchedules(res.data.data);
  };
  useEffect(() => { fetchSchedules(); }, [selectedDoctor]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/admin/doctors/${selectedDoctor}/schedules`, form);
      setShowModal(false);
      fetchSchedules();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add schedule');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this schedule block?')) return;
    await api.delete(`/admin/schedules/${id}`);
    fetchSchedules();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Schedules</h1>
          <p className="text-slate-500 text-sm mt-1">Manage weekly availability per doctor.</p>
        </div>
        <button onClick={() => setShowModal(true)} disabled={!selectedDoctor} className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 disabled:opacity-50">
          <Plus className="w-4 h-4" /> Add Block
        </button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-semibold text-slate-700 mb-2">Select Doctor</label>
        <select value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)} className="px-4 py-2.5 border border-slate-300 rounded-lg w-full max-w-md bg-white">
          {doctors.map(d => <option key={d._id} value={d._id}>{d.fullName} ({d.specialty})</option>)}
        </select>
      </div>

      {schedules.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No schedule blocks yet for this doctor.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
          {DAYS.map(day => {
            const dayBlocks = schedules.filter(s => s.weekday === day);
            if (dayBlocks.length === 0) return null;
            return (
              <div key={day} className="mb-4 last:mb-0">
                <h3 className="text-sm font-bold text-slate-500 uppercase mb-2">{day}</h3>
                <div className="flex flex-wrap gap-2">
                  {dayBlocks.map(block => (
                    <div key={block._id} className="flex items-center gap-2 bg-brand-50 text-brand-700 px-3 py-1.5 rounded-lg border border-brand-200">
                      <span className="text-sm font-semibold">{block.startTime} – {block.endTime}</span>
                      <button onClick={() => handleDelete(block._id)} className="text-brand-600 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">Add Schedule Block</h2>
            <form onSubmit={handleAdd} className="space-y-3">
              <select value={form.weekday} onChange={e => setForm({ ...form, weekday: e.target.value })} className="w-full px-4 py-2 border rounded-lg capitalize">
                {DAYS.map(d => <option key={d} value={d} className="capitalize">{d}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Start</label>
                  <input type="time" required value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} className="w-full px-4 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">End</label>
                  <input type="time" required value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} className="w-full px-4 py-2 border rounded-lg" />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 py-2.5 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="flex-1 bg-brand-600 hover:bg-brand-500 text-white py-2.5 rounded-lg font-semibold">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}