import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import EnrolledStudentsModal from './EnrolledStudentsModal';
import api from '../api/axios';

// Mock Axios API module
vi.mock('../api/axios');

const mockCourse = {
  id: 'course-123',
  code: 'CS101',
  title: 'Introduction to Computer Science',
};

const mockStudents = [
  {
    id: 's-1',
    fullName: 'Alice Johnson',
    email: 'alice.johnson@university.edu',
  },
  {
    id: 's-2',
    // Missing explicit name field to test email prefix fallback parsing
    email: 'john.doe@university.edu',
  },
];

describe('EnrolledStudentsModal Component', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. Loading State
  it('displays loading message while fetching student data', async () => {
    api.get.mockImplementationOnce(() => new Promise(() => {}));

    render(<EnrolledStudentsModal course={mockCourse} onClose={mockOnClose} />);

    expect(screen.getByText('Loading student list...')).toBeInTheDocument();
  });

  // 2. Data Fetching & Student List Rendering
  it('fetches student roster from API and renders student details correctly', async () => {
    api.get.mockResolvedValueOnce({ data: mockStudents });

    render(<EnrolledStudentsModal course={mockCourse} onClose={mockOnClose} />);

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/admin/courses/course-123/students');

      // Check header info
      expect(screen.getByText('Enrolled Students (2)')).toBeInTheDocument();
      expect(screen.getByText('CS101 - Introduction to Computer Science')).toBeInTheDocument();

      // Explicit student name
      expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
      expect(screen.getByText('alice.johnson@university.edu')).toBeInTheDocument();

      // Fallback student name parsed from email prefix ("john.doe" -> "John Doe")
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('john.doe@university.edu')).toBeInTheDocument();
    });
  });

  // 3. Fallback for Course Object using `_id`
  it('fetches roster using course._id when course.id is missing', async () => {
    const courseWithMongoId = {
      _id: 'mongo-id-999',
      code: 'MATH201',
      title: 'Calculus I',
    };

    api.get.mockResolvedValueOnce({ data: [] });

    render(<EnrolledStudentsModal course={courseWithMongoId} onClose={mockOnClose} />);

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/admin/courses/mongo-id-999/students');
    });
  });

  // 4. Empty State
  it('displays empty message when no students are enrolled', async () => {
    api.get.mockResolvedValueOnce({ data: [] });

    render(<EnrolledStudentsModal course={mockCourse} onClose={mockOnClose} />);

    await waitFor(() => {
      expect(
        screen.getByText('No students currently enrolled in this course.')
      ).toBeInTheDocument();
      expect(screen.getByText('Enrolled Students (0)')).toBeInTheDocument();
    });
  });

  // 5. Close Button Handler
  it('calls onClose callback when close button is clicked', async () => {
    api.get.mockResolvedValueOnce({ data: [] });

    render(<EnrolledStudentsModal course={mockCourse} onClose={mockOnClose} />);

    await waitFor(() => {
      expect(screen.getByText('Enrolled Students (0)')).toBeInTheDocument();
    });

    const closeButton = screen.getByRole('button');
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  // 6. API Failure Error Handling
  it('handles API error gracefully and stops loading', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    api.get.mockRejectedValueOnce(new Error('Network error'));

    render(<EnrolledStudentsModal course={mockCourse} onClose={mockOnClose} />);

    await waitFor(() => {
      expect(screen.queryByText('Loading student list...')).not.toBeInTheDocument();
      expect(
        screen.getByText('No students currently enrolled in this course.')
      ).toBeInTheDocument();
    });

    expect(consoleSpy).toHaveBeenCalledWith(
      'Failed to load students:',
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });
});