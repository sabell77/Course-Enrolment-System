import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import LoadingSpinner from './LoadingSpinner';

describe('LoadingSpinner Component', () => {
  // 1. Default Message Props
  it('renders with default message "Loading..." when no message prop is passed', () => {
    render(<LoadingSpinner />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  // 2. Custom Message Props
  it('renders custom message string when passed via props', () => {
    render(<LoadingSpinner message="Fetching your enrolled courses..." />);

    expect(screen.getByText('Fetching your enrolled courses...')).toBeInTheDocument();
  });

  // 3. Icon and Animation Class Verification
  it('renders animated spinner icon element', () => {
    const { container } = render(<LoadingSpinner />);

    // Query for the SVG element rendered by Lucide's Loader2
    const svgIcon = container.querySelector('svg');
    expect(svgIcon).toBeInTheDocument();
    expect(svgIcon).toHaveClass('animate-spin');
    expect(svgIcon).toHaveClass('text-blue-600');
  });
});