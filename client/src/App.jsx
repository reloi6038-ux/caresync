import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Clinics from './pages/Clinics';
import ClinicDetails from './pages/ClinicDetails';
import DoctorDetails from './pages/DoctorDetails';
import { ShieldCheck, ArrowRight } from 'lucide-react';

function Home() {
  const { user } = useAuth();
  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-brand-50 to-brand-100 opacity-50 z-0"></div>
      <div className="z-10">
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-6">
          Seamless Care. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-brand-400">Synchronized.</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
          CareSync is a premium platform designed for the modern healthcare network.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/clinics" className="bg-brand-600 hover:bg-brand-500 text-white px-8 py-3 rounded-xl font-semibold shadow-lg transition-all flex items-center gap-2">
            Find a Clinic <ArrowRight className="w-5 h-5" />
          </Link>
          {!user && (
            <Link to="/register" className="bg-white border border-slate-200 text-slate-700 px-8 py-3 rounded-xl font-semibold shadow-sm hover:bg-slate-50 transition-all">
              Create Account
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-surface flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Public Directory */}
              <Route path="/clinics" element={<Clinics />} />
              <Route path="/clinics/:id" element={<ClinicDetails />} />
              <Route path="/doctors/:id" element={<DoctorDetails />} />
              
              {/* Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
                <Route path="/dashboard" element={<Dashboard />} />
              </Route>
              
              <Route element={<ProtectedRoute allowedRoles={['clinic_admin', 'super_admin']} />}>
                <Route path="/admin" element={<div className="p-12 text-center text-2xl">Admin Dashboard Coming Soon</div>} />
              </Route>
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
