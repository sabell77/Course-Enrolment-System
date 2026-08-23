import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, User, Shield, LogOut, GraduationCap, Calendar } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo & Brand */}
          <Link to="/courses" className="flex items-center gap-2 text-blue-600 font-bold text-lg">
            <GraduationCap size={28} />
            <span>EduEnrol</span>
          </Link>

          {/* Nav Links */}
          <div className="flex items-center gap-6">
            <Link to="/courses" className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 transition">
              <BookOpen size={18} /> Courses
            </Link>

            {user.role === 'ROLE_STUDENT' && (
              <>
                <Link to="/my-records" className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 transition">
                  <User size={18} /> My Records
                </Link>
                <Link to="/timetable" className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 transition">
                  <Calendar size={18} /> My Timetable
                </Link>
              </>
            )}

            {user.role === 'ROLE_ADMIN' && (
              <>
                <Link to="/admin/courses" className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 transition">
                  <BookOpen size={18} /> Manage Courses
                </Link>
                <Link to="/admin/dashboard" className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 transition">
                  <Shield size={18} /> Admin Report
                </Link>
                <Link to="/admin/report" className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 transition">
                  Analytics Report
                </Link>
              </>
            )}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm font-semibold text-red-500 hover:text-red-700 transition ml-2 border-l pl-4 border-slate-200"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}