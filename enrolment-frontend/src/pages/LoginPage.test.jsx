import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import LoginPage from './LoginPage';
import api from '../api/axios';

// Mock axios API instance and react-router navigate
vi.mock('../api/axios');

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Helper to render component wrapped in Router context
const renderLoginPage = (onLoginSuccess = vi.fn()) => {
  return render(
    <BrowserRouter>
      <LoginPage onLoginSuccess={onLoginSuccess} />
    </BrowserRouter>
  );
};

describe('LoginPage Component', () => {
  const mockOnLoginSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  // 1. Initial Render Test
  it('renders login form elements properly', () => {
    renderLoginPage();

    expect(screen.getByText(/Course Enrolment Management System/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('user@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  // 2. Successful Login Test - Student Role
  it('handles successful student login, updates localStorage, and redirects to /courses', async () => {
    const mockAuthData = {
      token: 'fake-jwt-token',
      role: 'ROLE_STUDENT',
      email: 'student@example.com',
    };

    api.post.mockResolvedValueOnce({ data: mockAuthData });

    renderLoginPage(mockOnLoginSuccess);

    fireEvent.change(screen.getByPlaceholderText('user@example.com'), {
      target: { value: 'student@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'Password123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(localStorage.getItem('token')).toBe('fake-jwt-token');
      expect(localStorage.getItem('role')).toBe('ROLE_STUDENT');
      expect(localStorage.getItem('email')).toBe('student@example.com');
      expect(mockOnLoginSuccess).toHaveBeenCalledWith(mockAuthData);
      expect(mockNavigate).toHaveBeenCalledWith('/courses');
    });
  });

  // 3. Successful Login Test - Admin Role
  it('redirects to /admin/dashboard when user has ROLE_ADMIN role', async () => {
    const mockAuthData = {
      token: 'fake-admin-token',
      role: 'ROLE_ADMIN',
      email: 'admin@example.com',
    };

    api.post.mockResolvedValueOnce({ data: mockAuthData });

    renderLoginPage(mockOnLoginSuccess);

    fireEvent.change(screen.getByPlaceholderText('user@example.com'), {
      target: { value: 'admin@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'AdminPassword123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/admin/dashboard');
    });
  });

  // 4. Failed Login Test - 401 Unauthorized
  it('displays error message when receiving 401 Unauthorized', async () => {
    api.post.mockRejectedValueOnce({
      response: { status: 401, data: {} },
    });

    renderLoginPage();

    fireEvent.change(screen.getByPlaceholderText('user@example.com'), {
      target: { value: 'wrong@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'WrongPassword' },
    });

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Invalid email or password.')).toBeInTheDocument();
    });
  });

  // 5. Network Error Test
  it('displays network connection error when backend server is unreachable', async () => {
    
    const networkError = new Error('Network Error');
    networkError.isAxiosError = true;
    networkError.response = undefined;

    api.post.mockRejectedValueOnce(networkError);

    renderLoginPage();

    fireEvent.change(screen.getByPlaceholderText('user@example.com'), {
      target: { value: 'user@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'Password123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(
        screen.getByText('Unable to connect to server. Please check your network or backend service.')
      ).toBeInTheDocument();
    });
  });
});