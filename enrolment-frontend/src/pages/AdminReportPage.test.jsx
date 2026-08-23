import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AdminReportPage from './AdminReportPage';
import api from '../api/axios';

// Mock Axios API module
vi.mock('../api/axios');

// Mock LoadingSpinner child component
vi.mock('../components/LoadingSpinner', () => ({
  default: ({ message }) => <div data-testid="loading-spinner">{message}</div>,
}));

const mockPopularCoursesData = [
  {
    id: 'course-1',
    code: 'CS101',
    title: 'Data Structures',
    category: 'Computer Science',
    totalEnrolled: 40,
    capacity: 50,
  },
  {
    id: 'course-2',
    code: 'MATH201',
    title: 'Linear Algebra',
    category: 'Mathematics',
    totalEnrolled: 10,
    capacity: 50,
  },
];

describe('AdminReportPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. Loading State
  it('displays loading spinner while fetching popular courses report', async () => {
    api.get.mockImplementationOnce(() => new Promise(() => {}));

    render(<AdminReportPage />);

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    expect(
      screen.getByText('Generating course popularity report...')
    ).toBeInTheDocument();
  });

  // 2. Report Calculations & KPI Metrics
  it('fetches report data and correctly calculates KPI metrics', async () => {
    api.get.mockResolvedValueOnce({ data: mockPopularCoursesData });

    render(<AdminReportPage />);

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/admin/reports/popular-courses');

      // Total Enrolments: 40 + 10 = 50
      expect(screen.getByText('50')).toBeInTheDocument();

      // Fill Rate: (50 enrolments / 100 capacity) * 100 = 50.0%
      expect(screen.getByText('50.0%')).toBeInTheDocument();

      // Top Course: First item in array (CS101 - Data Structures)
      expect(screen.getByText('CS101 - Data Structures')).toBeInTheDocument();
    });
  });

  // 3. Table Rows & Rank Rendering
  it('renders popular course ranking table with ranks, details, and capacity gauges', async () => {
    api.get.mockResolvedValueOnce({ data: mockPopularCoursesData });

    render(<AdminReportPage />);

    await waitFor(() => {
      // Check Ranks
      expect(screen.getByText('#1')).toBeInTheDocument();
      expect(screen.getByText('#2')).toBeInTheDocument();

      // Check Course Details
      expect(screen.getByText('CS101')).toBeInTheDocument();
      expect(screen.getByText('Data Structures')).toBeInTheDocument();
      expect(screen.getByText('MATH201')).toBeInTheDocument();

      // Check Enrolled / Capacity strings
      expect(screen.getByText('40 / 50')).toBeInTheDocument();
      expect(screen.getByText('10 / 50')).toBeInTheDocument();

      // Check Fill Percentage Labels (40/50 = 80%, 10/50 = 20%)
      expect(screen.getByText('80%')).toBeInTheDocument();
      expect(screen.getByText('20%')).toBeInTheDocument();
    });
  });

  // 4. Empty Response Handling
  it('renders fallback state when course report returns empty array', async () => {
    api.get.mockResolvedValueOnce({ data: [] });

    render(<AdminReportPage />);

    await waitFor(() => {
      expect(
        screen.getByText('No course aggregation data available.')
      ).toBeInTheDocument();
      expect(screen.getByText('N/A')).toBeInTheDocument(); // Top Course KPI fallback
    });
  });

  // 5. API Error State
  it('displays error message when the report API call fails', async () => {
    api.get.mockRejectedValueOnce({
      response: {
        data: { message: 'Failed to load popular courses report.' },
      },
    });

    render(<AdminReportPage />);

    await waitFor(() => {
      expect(
        screen.getByText('Failed to load popular courses report.')
      ).toBeInTheDocument();
    });
  });
});