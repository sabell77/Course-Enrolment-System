import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CourseDetailPage from './CourseDetailPage';
import api from '../api/axios';

// Mock Axios API instance
vi.mock('../api/axios');

// Mock LoadingSpinner component
vi.mock('../components/LoadingSpinner', () => ({
  default: ({ message }) => <div data-testid="loading-spinner">{message}</div>,
}));

// Mock react-router-dom navigate hook
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockCourseData = {
  id: 'course-123',
  code: 'CS101',
  title: 'Introduction to Computer Science',
  category: 'COMPUTER SCIENCE',
  description: 'Learn fundamental programming concepts and data structures.',
  capacity: 30,
  enrolledCount: 12,
  credits: 4,
  location: 'Building B, Room 204',
  schedule: 'Monday 10:00 AM - 12:00 PM',
};

const renderCourseDetailPage = (role = 'ROLE_STUDENT', routeId = 'course-123') => {
  localStorage.setItem('role', role);

  return render(
    <MemoryRouter initialEntries={[`/courses/${routeId}`]}>
      <Routes>
        <Route path="/courses/:id" element={<CourseDetailPage />} />
      </Routes>
    </MemoryRouter>
  );
};

describe('CourseDetailPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  // 1. Initial Loading State
  it('renders loading spinner while fetching course details', async () => {
    api.get.mockImplementationOnce(() => new Promise(() => {}));

    renderCourseDetailPage();

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    expect(screen.getByText('Fetching course details...')).toBeInTheDocument();
  });

  // 2. Fetch and Render Course Information
  it('fetches and displays course details correctly', async () => {
    api.get.mockResolvedValueOnce({ data: mockCourseData });

    renderCourseDetailPage();

    await waitFor(() => {
      expect(screen.getByText('Introduction to Computer Science')).toBeInTheDocument();
      expect(screen.getByText(/CS101/i)).toBeInTheDocument(); // Changed to flexible regex
      expect(screen.getByText(/12 \/ 30 Enrolled/i)).toBeInTheDocument();
      expect(screen.getByText('4 Units')).toBeInTheDocument();
      expect(screen.getAllByText('Building B, Room 204')[0]).toBeInTheDocument();
      expect(screen.getByText('Monday 10:00 AM - 12:00 PM')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /enrol now/i })).toBeInTheDocument();
    });
  });

  // 3. Successful Enrolment Flow
  it('triggers enrolment API and displays success message on button click', async () => {
    api.get.mockResolvedValueOnce({ data: mockCourseData });
    api.post.mockResolvedValueOnce({ data: { message: 'Enrolled' } });

    renderCourseDetailPage('ROLE_STUDENT');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /enrol now/i })).toBeInTheDocument();
    });

    const enrolButton = screen.getByRole('button', { name: /enrol now/i });
    fireEvent.click(enrolButton);

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/enrolments/enrol', { courseId: 'course-123' });
      expect(screen.getByText('Successfully enrolled in this course!')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /view my records/i })).toBeInTheDocument();
    });
  });

  // 4. Role Authorization Guard Check (Hide enrolment for non-students)
  it('hides the enrolment bar when the user role is not ROLE_STUDENT', async () => {
    api.get.mockResolvedValueOnce({ data: mockCourseData });

    renderCourseDetailPage('ROLE_ADMIN');

    await waitFor(() => {
      expect(screen.getByText('Introduction to Computer Science')).toBeInTheDocument();
    });

    expect(screen.queryByRole('button', { name: /enrol now/i })).not.toBeInTheDocument();
    expect(screen.queryByText('Ready to join this class?')).not.toBeInTheDocument();
  });

  // 5. Course Full Capacity State
  it('disables enrolment button when class capacity is full', async () => {
    const fullCourseData = { ...mockCourseData, enrolledCount: 30, capacity: 30 };
    api.get.mockResolvedValueOnce({ data: fullCourseData });

    renderCourseDetailPage('ROLE_STUDENT');

    await waitFor(() => {
      const enrolButton = screen.getByRole('button', { name: /course full/i });
      expect(enrolButton).toBeDisabled();
      expect(screen.getByText('Class Full')).toBeInTheDocument();
    });
  });

  // 6. Navigation Check
  it('navigates back to /courses when back button is clicked', async () => {
    api.get.mockResolvedValueOnce({ data: mockCourseData });

    renderCourseDetailPage();

    await waitFor(() => {
      expect(screen.getByText('Introduction to Computer Science')).toBeInTheDocument();
    });

    const backButton = screen.getByRole('button', { name: /back to courses/i });
    fireEvent.click(backButton);

    expect(mockNavigate).toHaveBeenCalledWith('/courses');
  });

  // 7. Initial Fetch Error Handling
  it('displays error screen when initial fetch fails and course data is missing', async () => {
    api.get.mockRejectedValueOnce({
      response: { data: { message: 'Course ID does not exist.' } },
    });

    renderCourseDetailPage();

    await waitFor(() => {
      expect(screen.getByText('Error Loading Course')).toBeInTheDocument();
      expect(screen.getByText('Course ID does not exist.')).toBeInTheDocument();
    });
  });

  // 8. Enrolment API Failure
  it('displays action error banner when enrolment API request fails', async () => {
    api.get.mockResolvedValueOnce({ data: mockCourseData });
    api.post.mockRejectedValueOnce({
      response: { data: { message: 'You are already enrolled in this course.' } },
    });

    renderCourseDetailPage('ROLE_STUDENT');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /enrol now/i })).toBeInTheDocument();
    });

    const enrolButton = screen.getByRole('button', { name: /enrol now/i });
    fireEvent.click(enrolButton);

    await waitFor(() => {
      expect(screen.getByText('You are already enrolled in this course.')).toBeInTheDocument();
    });
  });
});