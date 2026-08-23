import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute({ user, allowedRole }) {
  // 1. If not logged in, redirect to login page
  if (!user || !user.token) {
    return <Navigate to="/login" replace />;
  }

  // 2. If a specific role is required (e.g. ROLE_ADMIN) and user doesn't have it
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/courses" replace />;
  }

  // 3. Authorized -> render child page
  return <Outlet />;
}