import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import EmptyState from './EmptyState';

describe('EmptyState Component', () => {
  // 1. Default Props Render
  it('renders default title and description when no props are provided', () => {
    render(<EmptyState />);

    expect(screen.getByText('No items found')).toBeInTheDocument();
    expect(
      screen.getByText('Try adjusting your search or check back later.')
    ).toBeInTheDocument();
  });

  // 2. Custom Props Render
  it('renders custom title and description when passed via props', () => {
    render(
      <EmptyState
        title="No Enrolments Found"
        description="You have not enrolled in any courses yet."
      />
    );

    expect(screen.getByText('No Enrolments Found')).toBeInTheDocument();
    expect(
      screen.getByText('You have not enrolled in any courses yet.')
    ).toBeInTheDocument();
  });

  // 3. Structure and Layout Check
  it('renders heading with correct styling hierarchy', () => {
    render(<EmptyState title="Search Failed" />);

    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveTextContent('Search Failed');
  });
});