import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Search, MapPin, Star, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Clinics() {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchClinics = async () => {
      try {
        const res = await api.get('/clinics');
        setClinics(res.data.data);
      } catch (err) {
        console.error('Failed to load clinics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchClinics();
  }, []);

  const filteredClinics = clinics.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Find a Clinic</h1>
          <p className="text-slate-500">Discover trusted healthcare providers near you.</p>
        </div>
        
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by clinic or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 shadow-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 bg-slate-100 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClinics.map((clinic, i) => (
            <motion.div
              key={clinic._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link to={`/clinics/${clinic._id}`} className="block h-full bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden group">
                <div className="h-32 bg-gradient-to-br from-brand-50 to-brand-100 p-6 flex items-start justify-between">
                  <div className="w-14 h-14 bg-white rounded-xl shadow-sm flex items-center justify-center text-brand-600 font-bold text-xl">
                    {clinic.name.charAt(0)}
                  </div>
                  <div className="flex items-center gap-1 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-md text-sm font-semibold text-slate-700">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    {clinic.rating.toFixed(1)}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors">{clinic.name}</h3>
                  <p className="flex items-center gap-1 text-sm text-slate-500 mt-1 mb-4">
                    <MapPin className="w-4 h-4" /> {clinic.area}, {clinic.city}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {clinic.specialties.slice(0, 2).map(s => (
                      <span key={s} className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{s}</span>
                    ))}
                    {clinic.specialties.length > 2 && (
                      <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded-md">+{clinic.specialties.length - 2} more</span>
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
          {filteredClinics.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-500">
              <Activity className="w-12 h-12 mx-auto text-slate-300 mb-4" />
              <p className="text-lg font-medium">No clinics found</p>
              <p className="text-sm">Try adjusting your search criteria.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
