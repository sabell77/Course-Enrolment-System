import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import ProtectedRoute from './ProtectedRoute';

// Dummy page components to verify navigation outcomes
const ProtectedChildPage = () => <div>Protected Child Route</div>;
const LoginPage = () => <div>Login Page</div>;
const CoursesPage = () => <div>Courses Catalog Page</div>;

const renderProtectedRoute = (user, allowedRole) => {
  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        {/* Public / Fallback Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/courses" element={<CoursesPage />} />

        {/* Protected Parent Route using Outlet */}
        <Route element={<ProtectedRoute user={user} allowedRole={allowedRole} />}>
          <Route path="/protected" element={<ProtectedChildPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
};

describe('ProtectedRoute Component', () => {
  // 1. Unauthenticated (no user object)
  it('redirects to /login when user object is null', () => {
    renderProtectedRoute(null, null);

    expect(screen.queryByText('Protected Child Route')).not.toBeInTheDocument();
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  // 2. Unauthenticated (user exists but no token)
  it('redirects to /login when user token is missing', () => {
    const userWithoutToken = { role: 'ROLE_STUDENT', email: 'test@example.com' };

    renderProtectedRoute(userWithoutToken, null);

    expect(screen.queryByText('Protected Child Route')).not.toBeInTheDocument();
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  // 3. Unauthorized Role
  it('redirects to /courses when user role does not match required allowedRole', () => {
    const studentUser = { token: 'jwt-token', role: 'ROLE_STUDENT' };

    renderProtectedRoute(studentUser, 'ROLE_ADMIN');

    expect(screen.queryByText('Protected Child Route')).not.toBeInTheDocument();
    expect(screen.getByText('Courses Catalog Page')).toBeInTheDocument();
  });

  // 4. Authorized Access (Matching Role)
  it('renders child outlet route when user has the required role', () => {
    const adminUser = { token: 'jwt-token', role: 'ROLE_ADMIN' };

    renderProtectedRoute(adminUser, 'ROLE_ADMIN');

    expect(screen.getByText('Protected Child Route')).toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
    expect(screen.queryByText('Courses Catalog Page')).not.toBeInTheDocument();
  });

  // 5. Authorized Access (No role restriction specified)
  it('renders child outlet route when no specific allowedRole is required', () => {
    const studentUser = { token: 'jwt-token', role: 'ROLE_STUDENT' };

    renderProtectedRoute(studentUser, undefined);

    expect(screen.getByText('Protected Child Route')).toBeInTheDocument();
  });
});