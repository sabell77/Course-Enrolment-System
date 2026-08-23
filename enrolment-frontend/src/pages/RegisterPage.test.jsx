import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import RegisterPage from './RegisterPage';
import api from '../api/axios';

// Mock Axios API instance and React Router navigate hook
vi.mock('../api/axios');

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderRegisterPage = (onLoginSuccess = vi.fn()) => {
  return render(
    <BrowserRouter>
      <RegisterPage onLoginSuccess={onLoginSuccess} />
    </BrowserRouter>
  );
};

describe('RegisterPage Component', () => {
  const mockOnLoginSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  // 1. Initial Render Test
  it('renders registration form elements correctly', () => {
    renderRegisterPage();

    expect(screen.getByText('Create Account')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('John Doe')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('user@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument(); // Role select box
    expect(screen.getByRole('button', { name: /register account/i })).toBeInTheDocument();
  });

  // 2. Student Registration Flow
  it('registers a student, saves auth details to localStorage, and navigates to /courses', async () => {
    const mockAuthResponse = {
      token: 'student-jwt-token',
      role: 'ROLE_STUDENT',
      email: 'student@example.com',
    };

    api.post.mockResolvedValueOnce({ data: mockAuthResponse });

    renderRegisterPage(mockOnLoginSuccess);

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'John Student' } });
    fireEvent.change(screen.getByPlaceholderText('user@example.com'), { target: { value: 'student@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'ROLE_STUDENT' } });

    fireEvent.click(screen.getByRole('button', { name: /register account/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/auth/register', {
        name: 'John Student',
        email: 'student@example.com',
        password: 'Password123!',
        role: 'ROLE_STUDENT',
      });
      expect(localStorage.getItem('token')).toBe('student-jwt-token');
      expect(localStorage.getItem('role')).toBe('ROLE_STUDENT');
      expect(mockOnLoginSuccess).toHaveBeenCalledWith(mockAuthResponse);
      expect(mockNavigate).toHaveBeenCalledWith('/courses');
    });
  });

  // 3. Admin Registration Flow
  it('registers an admin and navigates to /admin/dashboard', async () => {
    const mockAuthResponse = {
      token: 'admin-jwt-token',
      role: 'ROLE_ADMIN',
      email: 'admin@example.com',
    };

    api.post.mockResolvedValueOnce({ data: mockAuthResponse });

    renderRegisterPage(mockOnLoginSuccess);

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Admin User' } });
    fireEvent.change(screen.getByPlaceholderText('user@example.com'), { target: { value: 'admin@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'AdminPass123!' } });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'ROLE_ADMIN' } });

    fireEvent.click(screen.getByRole('button', { name: /register account/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/admin/dashboard');
    });
  });

  // 4. Registration Error Handling (e.g., Email Duplicate)
  it('displays error alert when registration request fails', async () => {
    api.post.mockRejectedValueOnce({
      response: { data: { message: 'Email is already registered.' } },
    });

    renderRegisterPage();

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Jane Doe' } });
    fireEvent.change(screen.getByPlaceholderText('user@example.com'), { target: { value: 'existing@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'Password123!' } });

    fireEvent.click(screen.getByRole('button', { name: /register account/i }));

    await waitFor(() => {
      expect(screen.getByText('Email is already registered.')).toBeInTheDocument();
    });
  });
});