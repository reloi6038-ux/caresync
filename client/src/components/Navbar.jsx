import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <Link to="/" className="flex items-center gap-2 font-bold text-xl text-slate-900">
        <ShieldCheck className="w-6 h-6 text-brand-600" />
        CareSync
      </Link>
      
      <div className="flex items-center gap-4">
        {user ? (
          <>
            <span className="text-sm font-medium text-slate-600 hidden sm:block">
              Hi, {user.fullName.split(' ')[0]}
            </span>
            <Link
              to={user.role === 'clinic_admin' || user.role === 'super_admin' ? '/admin' : '/dashboard'}
              className="text-sm font-semibold text-brand-600 hover:bg-brand-50 px-3 py-1.5 rounded-md transition-colors"
            >
              Dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm font-medium text-slate-500 hover:text-red-600 flex items-center gap-1 transition-colors"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">Sign in</Link>
            <Link to="/register" className="text-sm font-semibold bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg transition-colors">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
