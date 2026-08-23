import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AdminCoursesPage from './AdminCoursesPage';
import api from '../api/axios';

// Mock Axios API module
vi.mock('../api/axios');

// Mock EnrolledStudentsModal component
vi.mock('../components/EnrolledStudentsModal', () => ({
  default: ({ course, onClose }) => (
    <div data-testid="roster-modal">
      <span>Roster for {course.title}</span>
      <button onClick={onClose}>Close Roster</button>
    </div>
  ),
}));

const mockCoursesList = [
  {
    id: 'c-101',
    code: 'CS101',
    title: 'Intro to CS',
    description: 'Basics of programming',
    category: 'Computer Science',
    capacity: 30,
    credits: 3,
    enrolledCount: 5,
  },
  {
    id: 'c-102',
    code: 'MATH201',
    title: 'Linear Algebra',
    description: 'Matrices and vectors',
    category: 'Mathematics',
    capacity: 40,
    credits: 4,
    enrolledCount: 12,
  },
];

describe('AdminCoursesPage / ManageCoursesPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. Initial Render & Empty State
  it('renders empty state when no courses are present', async () => {
    api.get.mockResolvedValueOnce({ data: { content: [] } });

    render(<AdminCoursesPage />);

    await waitFor(() => {
      expect(screen.getByText('No courses in portal')).toBeInTheDocument();
    });
  });

  // 2. Render Courses Table
  it('fetches and displays course items in table', async () => {
    api.get.mockResolvedValueOnce({ data: { content: mockCoursesList } });

    render(<AdminCoursesPage />);

    await waitFor(() => {
      expect(screen.getByText('CS101')).toBeInTheDocument();
      expect(screen.getByText('Intro to CS')).toBeInTheDocument();
      expect(screen.getByText('MATH201')).toBeInTheDocument();
      expect(screen.getByText('Linear Algebra')).toBeInTheDocument();
    });
  });

  // 3. Course Creation Modal & Form Submission
  it('opens creation modal, fills form, and creates a new course', async () => {
    api.get.mockResolvedValueOnce({ data: { content: [] } });
    api.post.mockResolvedValueOnce({ data: { id: 'c-103' } });

    render(<AdminCoursesPage />);

    await waitFor(() => expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument());

    // Open Modal
    const addButton = screen.getByRole('button', { name: /add new course/i });
    fireEvent.click(addButton);

    expect(screen.getByRole('heading', { name: /create new course/i })).toBeInTheDocument();

    // Fill form fields
    fireEvent.change(screen.getByPlaceholderText('CS101'), { target: { value: 'ENG101' } });
    fireEvent.change(screen.getByPlaceholderText('Data Structures & Algorithms'), {
      target: { value: 'Technical Writing' },
    });

    // Submit form
    const submitBtn = screen.getByRole('button', { name: /create course/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        '/courses',
        expect.objectContaining({
          code: 'ENG101',
          title: 'Technical Writing',
        })
      );
      expect(screen.getByText('Course created successfully.')).toBeInTheDocument();
    });
  });

  // 4. Edit Course Modal Flow
  it('opens edit modal prepopulated with course data and updates course on submission', async () => {
    api.get.mockResolvedValueOnce({ data: { content: mockCoursesList } });
    api.put.mockResolvedValueOnce({ data: {} });

    render(<AdminCoursesPage />);

    await waitFor(() => expect(screen.getByText('CS101')).toBeInTheDocument());

    // Click edit button for the first course
    const editBtns = screen.getAllByTitle('Edit Course');
    fireEvent.click(editBtns[0]);

    expect(screen.getByRole('heading', { name: /edit course/i })).toBeInTheDocument();
    expect(screen.getByDisplayValue('CS101')).toBeInTheDocument();

    // Update title field
    fireEvent.change(screen.getByDisplayValue('Intro to CS'), {
      target: { value: 'Advanced CS Basics' },
    });

    // Save Changes
    const saveBtn = screen.getByRole('button', { name: /save changes/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith(
        '/courses/c-101',
        expect.objectContaining({
          code: 'CS101',
          title: 'Advanced CS Basics',
        })
      );
      expect(screen.getByText('Course updated successfully.')).toBeInTheDocument();
    });
  });

  // 5. Delete Course Flow
  it('deletes course when confirmed via window.confirm', async () => {
    api.get.mockResolvedValueOnce({ data: { content: mockCoursesList } });
    api.delete.mockResolvedValueOnce({});
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<AdminCoursesPage />);

    await waitFor(() => expect(screen.getByText('CS101')).toBeInTheDocument());

    const deleteBtns = screen.getAllByTitle('Delete Course');
    fireEvent.click(deleteBtns[0]);

    await waitFor(() => {
      expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to delete this course?');
      expect(api.delete).toHaveBeenCalledWith('/courses/c-101');
      expect(screen.getByText('Course deleted successfully.')).toBeInTheDocument();
      expect(screen.queryByText('Intro to CS')).not.toBeInTheDocument();
    });
  });

  // 6. Roster Modal Trigger
  it('opens enrolled students roster modal when course title is clicked', async () => {
    api.get.mockResolvedValueOnce({ data: { content: mockCoursesList } });

    render(<AdminCoursesPage />);

    await waitFor(() => expect(screen.getByText('Intro to CS')).toBeInTheDocument());

    fireEvent.click(screen.getByText('Intro to CS'));

    expect(screen.getByTestId('roster-modal')).toBeInTheDocument();
    expect(screen.getByText('Roster for Intro to CS')).toBeInTheDocument();
  });
});