import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CourseListPage from './pages/CourseListPage';
import CourseDetailPage from './pages/CourseDetailPage';
import MyEnrolmentsPage from './pages/MyEnrolmentsPage';
import StudentTimetablePage from './pages/StudentTimetablePage'; 
import AdminCoursesPage from './pages/AdminCoursesPage';
import AdminDashboardPage from './pages/AdminDashboard';
import AdminReportPage from './pages/AdminReportPage';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Restore user session on page refresh
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const email = localStorage.getItem('email');

    if (token && role) {
      setUser({ token, role, email });
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('email');
    setUser(null);
    navigate('/login');
  };

  if (loading) return null; // Prevent route flashing while reading localStorage

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Navigation Bar */}
      <Navbar user={user} onLogout={handleLogout} />

      <main>
        <Routes>
          {/* Root Redirect: Sends unauthenticated users directly to /login */}
          <Route
            path="/"
            element={
              <Navigate
                to={user ? (user.role === 'ROLE_ADMIN' ? '/admin/dashboard' : '/courses') : '/login'}
                replace
              />
            }
          />

          {/* Authentication Routes */}
          <Route path="/login" element={<LoginPage onLoginSuccess={handleLoginSuccess} />} />
          <Route path="/register" element={<RegisterPage onLoginSuccess={handleLoginSuccess} />} />

          {/* Protected Student Routes (Logged-in Users) */}
          <Route element={<ProtectedRoute user={user} />}>
            <Route path="/courses" element={<CourseListPage />} />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
            <Route path="/my-records" element={<MyEnrolmentsPage />} />
            <Route path="/timetable" element={<StudentTimetablePage />} /> 
          </Route>

          {/* Protected Admin-Only Routes */}
          <Route element={<ProtectedRoute user={user} allowedRole="ROLE_ADMIN" />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/courses" element={<AdminCoursesPage />} />
            <Route path="/admin/report" element={<AdminReportPage />} />
          </Route>

          {/* Fallback Catch-All Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}