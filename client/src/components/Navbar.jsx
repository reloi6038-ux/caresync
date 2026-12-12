import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Menu, X, LogOut, LayoutDashboard, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/clinics', label: 'Find a Clinic' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const dashHref = user?.role === 'clinic_admin' || user?.role === 'super_admin' ? '/admin' : '/dashboard';

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'glass border-b border-slate-200/60 dark:border-slate-800/60 shadow-sm' : 'bg-white/80 dark:bg-slate-900/80 border-b border-transparent'}`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <img src="/logo.svg" alt="CareSync" className="w-9 h-9 group-hover:scale-105 transition-transform" />
          <span className="font-display font-extrabold text-xl tracking-tight text-ink-900">CareSync</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive ? 'text-brand-700 bg-brand-50 dark:text-brand-400 dark:bg-brand-950/30' : 'text-ink-700 hover:text-ink-900 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {label}
            </NavLink>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2 rounded-lg text-ink-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {user ? (
            <>
              <Link to={dashHref} className="px-4 py-2 rounded-lg text-sm font-semibold text-ink-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" /> {user.role === 'clinic_admin' || user.role === 'super_admin' ? 'Admin' : 'Dashboard'}
              </Link>
              <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-400 flex items-center justify-center font-bold text-sm">{user.fullName.charAt(0)}</div>
                <span className="text-sm font-medium text-ink-700 hidden lg:inline">{user.fullName.split(' ')[0]}</span>
              </div>
              <button onClick={handleLogout} className="p-2 rounded-lg text-ink-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors" aria-label="Logout"><LogOut className="w-4 h-4" /></button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 rounded-lg text-sm font-semibold text-ink-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Sign in</Link>
              <Link to="/register" className="px-5 py-2 rounded-lg text-sm font-semibold bg-brand-600 text-white hover:bg-brand-700 shadow-sm hover:shadow-md transition-all">Get Started</Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button onClick={toggleTheme} className="p-2 rounded-lg text-ink-500" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Toggle menu">
            {mobileOpen ? <X className="w-5 h-5 text-ink-900" /> : <Menu className="w-5 h-5 text-ink-900" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-4 py-4 space-y-1">
              {navLinks.map(({ to, label, end }) => (
                <NavLink key={to} to={to} end={end} className={({ isActive }) => `block px-4 py-3 rounded-lg text-base font-semibold ${isActive ? 'text-brand-700 bg-brand-50 dark:text-brand-400 dark:bg-brand-950/30' : 'text-ink-700 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>{label}</NavLink>
              ))}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                {user ? (
                  <>
                    <Link to={dashHref} className="block px-4 py-3 rounded-lg text-base font-semibold bg-slate-100 dark:bg-slate-800 text-ink-900">Dashboard</Link>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-3 rounded-lg text-base font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30">Logout</button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="block px-4 py-3 rounded-lg text-base font-semibold bg-slate-100 dark:bg-slate-800 text-ink-900">Sign in</Link>
                    <Link to="/register" className="block px-4 py-3 rounded-lg text-base font-semibold bg-brand-600 text-white text-center">Get Started</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}