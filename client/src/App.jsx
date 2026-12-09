import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollProgress from './components/ScrollProgress';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Clinics from './pages/Clinics';
import ClinicDetails from './pages/ClinicDetails';
import DoctorDetails from './pages/DoctorDetails';
import Checkout from './pages/Checkout';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollProgress />
        <div className="min-h-screen bg-surface flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/clinics" element={<Clinics />} />
              <Route path="/clinics/:id" element={<ClinicDetails />} />
              <Route path="/doctors/:id" element={<DoctorDetails />} />
              <Route path="/checkout" element={<Checkout />} />

              <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
                <Route path="/dashboard" element={<Dashboard />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['clinic_admin', 'super_admin']} />}>
                <Route path="/admin" element={<div className="p-12 text-center text-2xl">Admin Dashboard (Phase 8)</div>} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
