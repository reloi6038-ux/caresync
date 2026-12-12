import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollProgress from './components/ScrollProgress';
import StickyMobileCTA from './components/StickyMobileCTA';
import BackToTop from './components/BackToTop';
import ProtectedRoute from './components/ProtectedRoute';

const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Clinics = lazy(() => import('./pages/Clinics'));
const ClinicDetails = lazy(() => import('./pages/ClinicDetails'));
const DoctorDetails = lazy(() => import('./pages/DoctorDetails'));
const Checkout = lazy(() => import('./pages/Checkout'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const AdminAppointments = lazy(() => import('./pages/admin/AdminAppointments'));
const AdminDoctors = lazy(() => import('./pages/admin/AdminDoctors'));
const AdminSchedules = lazy(() => import('./pages/admin/AdminSchedules'));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-surface">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
        <p className="text-sm font-medium text-ink-500 animate-pulse">Loading CareSync...</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ScrollProgress />
          <div className="min-h-screen bg-surface flex flex-col pb-20 md:pb-0 transition-colors duration-300">
            <Navbar />
            <main className="flex-1">
              <Suspense fallback={<PageLoader />}>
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
                    <Route path="/admin" element={<AdminLayout />}>
                      <Route index element={<AdminOverview />} />
                      <Route path="appointments" element={<AdminAppointments />} />
                      <Route path="doctors" element={<AdminDoctors />} />
                      <Route path="schedules" element={<AdminSchedules />} />
                    </Route>
                  </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
          </div>
          <StickyMobileCTA />
          <BackToTop />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}