import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AdminDashboard from './AdminDashboard';
import api from '../api/axios';

// Mock Axios API instance
vi.mock('../api/axios');

// Mock LoadingSpinner child component
vi.mock('../components/LoadingSpinner', () => ({
  default: ({ message }) => <div data-testid="loading-spinner">{message}</div>,
}));

const mockCoursesData = {
  data: {
    content: [
      { id: 'course-1', enrolledCount: 20, capacity: 50 },
      { id: 'course-2', enrolledCount: 30, capacity: 50 },
    ],
  },
};

const renderAdminDashboard = () => {
  return render(
    <BrowserRouter>
      <AdminDashboard />
    </BrowserRouter>
  );
};

describe('AdminDashboard Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. Loading State
  it('displays loading spinner while fetching system metrics', async () => {
    api.get.mockImplementationOnce(() => new Promise(() => {}));

    renderAdminDashboard();

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    expect(screen.getByText('Loading system metrics...')).toBeInTheDocument();
  });

  // 2. Metrics Calculation & Data Display
  it('fetches courses and correctly calculates total courses, enrolments, and capacity percentage', async () => {
    api.get.mockResolvedValueOnce(mockCoursesData);

    renderAdminDashboard();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/courses?size=100');
      // Total Courses = 2
      expect(screen.getByText('2')).toBeInTheDocument();
      // Total Enrolments = 20 + 30 = 50
      expect(screen.getByText('50')).toBeInTheDocument();
      // Capacity Filled = (50 enrolments / 100 capacity) * 100 = 50%
      expect(screen.getByText('50%')).toBeInTheDocument();
    });
  });

  // 3. Zero Capacity Edge Case
  it('handles zero capacity gracefully without division by zero errors', async () => {
    api.get.mockResolvedValueOnce({
      data: {
        content: [{ id: 'course-1', enrolledCount: 0, capacity: 0 }],
      },
    });

    renderAdminDashboard();

    await waitFor(() => {
      expect(screen.getByText('0%')).toBeInTheDocument();
    });
  });

  // 4. API Failure / Error State
  it('displays an error message when API call fails', async () => {
    api.get.mockRejectedValueOnce({
      response: { data: { message: 'Failed to load dashboard metrics.' } },
    });

    renderAdminDashboard();

    await waitFor(() => {
      expect(screen.getByText('Failed to load dashboard metrics.')).toBeInTheDocument();
    });
  });

  // 5. Navigation Links
  it('renders correct navigation links for course management and catalog preview', async () => {
    api.get.mockResolvedValueOnce(mockCoursesData);

    renderAdminDashboard();

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /manage courses/i })).toHaveAttribute(
        'href',
        '/admin/courses'
      );
      expect(screen.getByRole('link', { name: /student catalog preview/i })).toHaveAttribute(
        'href',
        '/courses'
      );
    });
  });
});