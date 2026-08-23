import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CourseListPage from './CourseListPage';
import api from '../api/axios';

// Mock Axios API instance
vi.mock('../api/axios');

// Mock child components if needed
vi.mock('../components/LoadingSpinner', () => ({
  default: ({ message }) => <div data-testid="loading-spinner">{message || 'Loading...'}</div>,
}));

vi.mock('../components/EmptyState', () => ({
  default: ({ title, description }) => (
    <div data-testid="empty-state">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  ),
}));

const mockCoursesResponse = {
  data: {
    content: [
      {
        id: '1',
        code: 'CS101',
        title: 'Intro to Computer Science',
        description: 'Learn programming fundamentals',
        category: 'COMPUTER SCIENCE',
        capacity: 50,
      },
      {
        id: '2',
        code: 'MATH201',
        title: 'Calculus II',
        description: 'Advanced integration and calculus',
        category: 'MATHEMATICS',
        capacity: 30,
      },
      {
        id: '3',
        code: 'CS102',
        title: 'Data Structures',
        description: 'Arrays, Trees, Graphs',
        category: 'COMPUTER SCIENCE',
        capacity: 40,
      },
    ],
    totalPages: 2,
  },
};

const renderCourseListPage = () => {
  return render(
    <BrowserRouter>
      <CourseListPage />
    </BrowserRouter>
  );
};

describe('CourseListPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. Initial Loading State Test
  it('displays loading spinner while fetching course data', async () => {
    api.get.mockImplementationOnce(() => new Promise(() => {}));

    renderCourseListPage();

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    expect(screen.getByText('Fetching courses...')).toBeInTheDocument();
  });

  // 2. Successful Data Fetching & Rendering
  it('fetches and displays courses along with category filter options', async () => {
    api.get.mockResolvedValueOnce(mockCoursesResponse);

    renderCourseListPage();

    await waitFor(() => {
      expect(screen.getByText('CS101')).toBeInTheDocument();
      expect(screen.getByText('Intro to Computer Science')).toBeInTheDocument();
      expect(screen.getByText('MATH201')).toBeInTheDocument();
      expect(screen.getByText('Calculus II')).toBeInTheDocument();
    });

    // Verify dynamic category dropdown values
    const categorySelect = screen.getAllByRole('combobox')[0];
    expect(categorySelect).toHaveTextContent('All Categories');
    expect(categorySelect).toHaveTextContent('COMPUTER SCIENCE');
    expect(categorySelect).toHaveTextContent('MATHEMATICS');
  });

  // 3. Client-Side Category Filtering
  it('filters courses by selected category', async () => {
    api.get.mockResolvedValueOnce(mockCoursesResponse);

    renderCourseListPage();

    await waitFor(() => {
      expect(screen.getByText('Intro to Computer Science')).toBeInTheDocument();
    });

    const categorySelect = screen.getAllByRole('combobox')[0];
    fireEvent.change(categorySelect, { target: { value: 'MATHEMATICS' } });

    expect(screen.queryByText('Intro to Computer Science')).not.toBeInTheDocument();
    expect(screen.getByText('Calculus II')).toBeInTheDocument();
  });

  // 4. Client-Side Sorting
  it('sorts courses based on title and capacity options', async () => {
    api.get.mockResolvedValueOnce(mockCoursesResponse);

    renderCourseListPage();

    await waitFor(() => {
      expect(screen.getByText('Intro to Computer Science')).toBeInTheDocument();
    });

    const sortSelect = screen.getAllByRole('combobox')[1];

    // Sort by Capacity Descending
    fireEvent.change(sortSelect, { target: { value: 'capacity-desc' } });
    const courseTitles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(courseTitles).toEqual([
      'Intro to Computer Science', // Cap: 50
      'Data Structures',           // Cap: 40
      'Calculus II',               // Cap: 30
    ]);
  });

  // 5. Server-Side Search Integration & Pagination Reset
  it('triggers an API call when search input changes and resets page to 0', async () => {
    api.get.mockResolvedValueOnce(mockCoursesResponse);

    renderCourseListPage();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/courses?search=&page=0&size=6');
    });

    api.get.mockResolvedValueOnce(mockCoursesResponse);

    const searchInput = screen.getByPlaceholderText('Search by title or code...');
    fireEvent.change(searchInput, { target: { value: 'CS' } });

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/courses?search=CS&page=0&size=6');
    });
  });

  // 6. Pagination Flow
  it('handles Next and Previous page navigation', async () => {
    api.get.mockResolvedValueOnce(mockCoursesResponse);

    renderCourseListPage();

    await waitFor(() => {
      expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    });

    api.get.mockResolvedValueOnce(mockCoursesResponse);

    const nextButton = screen.getByRole('button', { name: /next/i });
    fireEvent.click(nextButton);

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/courses?search=&page=1&size=6');
    });
  });

  // 7. Empty State Handling
  it('renders EmptyState component when no courses are returned', async () => {
    api.get.mockResolvedValueOnce({ data: { content: [], totalPages: 0 } });

    renderCourseListPage();

    await waitFor(() => {
      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
      expect(screen.getByText('No courses found')).toBeInTheDocument();
    });
  });

  // 8. Error State Handling
  it('displays error banner when fetching courses fails', async () => {
    api.get.mockRejectedValueOnce({
      response: { data: { message: 'Failed to connect to backend service.' } },
    });

    renderCourseListPage();

    await waitFor(() => {
      expect(screen.getByText('Failed to connect to backend service.')).toBeInTheDocument();
    });
  });
});