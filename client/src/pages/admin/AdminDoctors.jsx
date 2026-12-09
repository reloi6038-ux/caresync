import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Plus, UserCheck, UserX, Edit2, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const SPECIALTIES = ['General Practice', 'Pediatrics', 'Internal Medicine', 'Obstetrics & Gynaecology', 'Dermatology', 'Cardiology'];

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ fullName: '', specialty: 'General Practice', email: '', phone: '', bio: '', consultationDurationMinutes: 30 });

  const fetchDoctors = async () => {
    const res = await api.get('/admin/doctors');
    setDoctors(res.data.data);
  };
  useEffect(() => { fetchDoctors(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ fullName: '', specialty: 'General Practice', email: '', phone: '', bio: '', consultationDurationMinutes: 30 });
    setShowModal(true);
  };

  const openEdit = (doc) => {
    setEditing(doc);
    setForm({
      fullName: doc.fullName, specialty: doc.specialty, email: doc.email || '', phone: doc.phone || '',
      bio: doc.bio || '', consultationDurationMinutes: doc.consultationDurationMinutes,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) {
      await api.patch(`/admin/doctors/${editing._id}`, form);
    } else {
      await api.post('/admin/doctors', form);
    }
    setShowModal(false);
    fetchDoctors();
  };

  const handleToggle = async (id) => {
    if (!window.confirm("Toggle this doctor's active status?")) return;
    await api.patch(`/admin/doctors/${id}/toggle`);
    fetchDoctors();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Doctors</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your clinic's medical staff.</p>
        </div>
        <button onClick={openNew} className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Doctor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {doctors.map(d => (
          <div key={d._id} className={`bg-white p-5 rounded-2xl border shadow-soft ${d.isActive ? 'border-slate-200' : 'border-red-200 bg-red-50/30'}`}>
            <div className="flex justify-between items-start mb-3">
              <div className="w-12 h-12 bg-brand-50 rounded-full flex items-center justify-center text-brand-600 font-bold">
                {d.fullName.split(' ').slice(-1)[0].charAt(0)}
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(d)} className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => handleToggle(d._id)} className={`p-1.5 rounded ${d.isActive ? 'text-slate-400 hover:text-red-600 hover:bg-red-50' : 'text-red-500 hover:text-green-600 hover:bg-green-50'}`}>
                  {d.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <h3 className="font-bold text-slate-900 flex items-center gap-1">
              {d.fullName} {d.isVerified && <CheckCircle className="w-4 h-4 text-brand-500" />}
            </h3>
            <p className="text-sm text-brand-600 font-medium">{d.specialty}</p>
            <p className="text-xs text-slate-500 mt-2">{d.consultationDurationMinutes} min consultations</p>
            <div className={`mt-3 inline-block px-2 py-0.5 rounded text-xs font-bold ${d.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {d.isActive ? 'Active' : 'Inactive'}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editing ? 'Edit Doctor' : 'Add Doctor'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input required placeholder="Full Name" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} className="w-full px-4 py-2 border rounded-lg" />
              <select value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} className="w-full px-4 py-2 border rounded-lg">
                {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="px-4 py-2 border rounded-lg" />
                <input placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="px-4 py-2 border rounded-lg" />
              </div>
              <textarea placeholder="Bio (optional)" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={3} className="w-full px-4 py-2 border rounded-lg" />
              <input type="number" min="10" max="120" value={form.consultationDurationMinutes} onChange={e => setForm({ ...form, consultationDurationMinutes: Number(e.target.value) })} className="w-full px-4 py-2 border rounded-lg" placeholder="Consultation Duration (minutes)" />
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 py-2.5 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="flex-1 bg-brand-600 hover:bg-brand-500 text-white py-2.5 rounded-lg font-semibold">{editing ? 'Save' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}