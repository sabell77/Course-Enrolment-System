import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Navbar from './Navbar';

// Mock useNavigate hook
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderNavbar = (user = null, onLogout = vi.fn()) => {
  return render(
    <BrowserRouter>
      <Navbar user={user} onLogout={onLogout} />
    </BrowserRouter>
  );
};

describe('Navbar Component', () => {
  const mockLogout = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. Unauthenticated / Null User State
  it('renders nothing when user prop is null or undefined', () => {
    const { container } = renderNavbar(null, mockLogout);
    expect(container).toBeEmptyDOMElement();
  });

  // 2. Student Role View
  it('renders student specific links (My Records, My Timetable) for ROLE_STUDENT', () => {
    const studentUser = { role: 'ROLE_STUDENT', username: 'student1' };
    renderNavbar(studentUser, mockLogout);

    expect(screen.getByRole('link', { name: /courses/i })).toHaveAttribute('href', '/courses');
    expect(screen.getByRole('link', { name: /my records/i })).toHaveAttribute('href', '/my-records');
    expect(screen.getByRole('link', { name: /my timetable/i })).toHaveAttribute('href', '/timetable');

    // Admin links should not be visible
    expect(screen.queryByRole('link', { name: /manage courses/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /admin report/i })).not.toBeInTheDocument();
  });

 // 3. Admin Role View
  it('renders admin specific links (Manage Courses, Admin Report, Analytics) for ROLE_ADMIN', () => {
    const adminUser = { role: 'ROLE_ADMIN', username: 'admin1' };
    renderNavbar(adminUser, mockLogout);

    expect(screen.getByRole('link', { name: /^courses$/i })).toHaveAttribute('href', '/courses');
    expect(screen.getByRole('link', { name: /manage courses/i })).toHaveAttribute('href', '/admin/courses');
    expect(screen.getByRole('link', { name: /^admin report$/i })).toHaveAttribute('href', '/admin/dashboard');
    expect(screen.getByRole('link', { name: /analytics report/i })).toHaveAttribute('href', '/admin/report');

    // Student links should not be visible
    expect(screen.queryByRole('link', { name: /my records/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /my timetable/i })).not.toBeInTheDocument();
  });

  // 4. Logout Action Execution
  it('calls onLogout callback and navigates to /login when Logout button is clicked', () => {
    const studentUser = { role: 'ROLE_STUDENT' };
    renderNavbar(studentUser, mockLogout);

    const logoutButton = screen.getByRole('button', { name: /logout/i });
    fireEvent.click(logoutButton);

    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });
});