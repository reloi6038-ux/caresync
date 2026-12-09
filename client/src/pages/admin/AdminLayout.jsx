import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Calendar, Stethoscope, Clock, LogOut, ShieldCheck } from 'lucide-react';

const navItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/appointments', label: 'Appointments', icon: Calendar },
  { to: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
  { to: '/admin/schedules', label: 'Schedules', icon: Clock },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col p-6 sticky top-16 h-[calc(100vh-64px)] shrink-0">
        <div className="flex items-center gap-2 mb-8 text-white">
          <ShieldCheck className="w-6 h-6 text-brand-400" />
          <div className="min-w-0">
            <div className="font-bold">Admin Panel</div>
            <div className="text-xs text-slate-400 truncate">{user?.fullName}</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-brand-600 text-white' : 'hover:bg-slate-800'
                }`
              }
            >
              <Icon className="w-4 h-4" /> {label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto bg-surface">
        <Outlet />
      </main>
    </div>
  );
}