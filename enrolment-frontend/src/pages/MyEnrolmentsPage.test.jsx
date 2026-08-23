import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import MyEnrolmentsPage from './MyEnrolmentsPage';
import api from '../api/axios';

// Mock Axios API instance
vi.mock('../api/axios');

// Mock child components
vi.mock('../components/LoadingSpinner', () => ({
  default: ({ message }) => <div data-testid="loading-spinner">{message}</div>,
}));

vi.mock('../components/EmptyState', () => ({
  default: ({ title, description }) => (
    <div data-testid="empty-state">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  ),
}));

const mockRawEnrolments = [
  {
    id: 'enrol-1',
    courseId: 'course-101',
    enrolledAt: '2026-02-15T10:00:00Z',
  },
];

const mockCourseDetails = {
  id: 'course-101',
  code: 'CS101',
  title: 'Intro to Computer Science',
  category: 'COMPUTER SCIENCE',
  description: 'Fundamentals of programming and problem-solving.',
};

const renderMyEnrolmentsPage = () => {
  return render(
    <BrowserRouter>
      <MyEnrolmentsPage />
    </BrowserRouter>
  );
};

describe('MyEnrolmentsPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, 'confirm').mockImplementation(() => true);
  });

  // 1. Loading State
  it('displays loading spinner while fetching enrolment records', async () => {
    api.get.mockImplementationOnce(() => new Promise(() => {}));

    renderMyEnrolmentsPage();

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    expect(screen.getByText('Fetching your enrolled courses...')).toBeInTheDocument();
  });

  // 2. Fetch Enrolments & Enrich Course Data
  it('fetches enrolments and displays enriched course details', async () => {
    api.get.mockResolvedValueOnce({ data: mockRawEnrolments });
    api.get.mockResolvedValueOnce({ data: mockCourseDetails });

    renderMyEnrolmentsPage();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/enrolments/my-courses');
      expect(api.get).toHaveBeenCalledWith('/courses/course-101');
      expect(screen.getByText('CS101')).toBeInTheDocument();
      expect(screen.getByText('Intro to Computer Science')).toBeInTheDocument();
      expect(screen.getByText('Fundamentals of programming and problem-solving.')).toBeInTheDocument();
    });
  });

  // 3. Drop Course Flow (Confirmed)
  it('calls drop course API and removes card upon user confirmation', async () => {
    api.get.mockResolvedValueOnce({ data: mockRawEnrolments });
    api.get.mockResolvedValueOnce({ data: mockCourseDetails });
    api.post.mockResolvedValueOnce({ data: { message: 'Dropped' } });

    renderMyEnrolmentsPage();

    await waitFor(() => {
      expect(screen.getByText('Intro to Computer Science')).toBeInTheDocument();
    });

    const dropButton = screen.getByRole('button', { name: /drop course/i });
    fireEvent.click(dropButton);

    await waitFor(() => {
      expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to drop this course?');
      expect(api.post).toHaveBeenCalledWith('/enrolments/drop', { courseId: 'course-101' });
      expect(screen.getByText('Successfully dropped the course.')).toBeInTheDocument();
      expect(screen.queryByText('Intro to Computer Science')).not.toBeInTheDocument();
    });
  });

  // 4. Drop Course Cancelled by User
  it('does not call drop API if user cancels confirmation dialog', async () => {
    vi.spyOn(window, 'confirm').mockReturnValueOnce(false);
    api.get.mockResolvedValueOnce({ data: mockRawEnrolments });
    api.get.mockResolvedValueOnce({ data: mockCourseDetails });

    renderMyEnrolmentsPage();

    await waitFor(() => {
      expect(screen.getByText('Intro to Computer Science')).toBeInTheDocument();
    });

    const dropButton = screen.getByRole('button', { name: /drop course/i });
    fireEvent.click(dropButton);

    expect(api.post).not.toHaveBeenCalled();
    expect(screen.getByText('Intro to Computer Science')).toBeInTheDocument();
  });

  // 5. Empty State
  it('renders EmptyState component when student has no enrolments', async () => {
    api.get.mockResolvedValueOnce({ data: [] });

    renderMyEnrolmentsPage();

    await waitFor(() => {
      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
      expect(screen.getByText('No Enrolments Found')).toBeInTheDocument();
    });
  });

  // 6. Fetching Error State
  it('displays error message when fetching enrolments fails', async () => {
    api.get.mockRejectedValueOnce({
      response: { data: { message: 'Failed to retrieve records.' } },
    });

    renderMyEnrolmentsPage();

    await waitFor(() => {
      expect(screen.getByText('Failed to retrieve records.')).toBeInTheDocument();
    });
  });

  // 7. Drop Action Error Handling
  it('displays error banner when drop API call fails', async () => {
    api.get.mockResolvedValueOnce({ data: mockRawEnrolments });
    api.get.mockResolvedValueOnce({ data: mockCourseDetails });
    api.post.mockRejectedValueOnce({
      response: { data: { message: 'Drop deadline has passed.' } },
    });

    renderMyEnrolmentsPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /drop course/i })).toBeInTheDocument();
    });

    const dropButton = screen.getByRole('button', { name: /drop course/i });
    fireEvent.click(dropButton);

    await waitFor(() => {
      expect(screen.getByText('Drop deadline has passed.')).toBeInTheDocument();
    });
  });
});