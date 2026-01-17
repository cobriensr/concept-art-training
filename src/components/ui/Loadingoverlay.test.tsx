import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LoadingOverlay } from './Loadingoverlay';

describe('LoadingOverlay', () => {
  it('should not render when isLoading is false', () => {
    render(<LoadingOverlay isLoading={false} message="Loading..." />);

    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });

  it('should render when isLoading is true', () => {
    render(<LoadingOverlay isLoading={true} message="Loading..." />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('should display the main message', () => {
    render(<LoadingOverlay isLoading={true} message="Generating Brief" />);

    expect(screen.getByText('Generating Brief')).toBeInTheDocument();
  });

  it('should display the submessage when provided', () => {
    render(
      <LoadingOverlay
        isLoading={true}
        message="Generating Brief"
        submessage="Contacting AI provider..."
      />
    );

    expect(screen.getByText('Generating Brief')).toBeInTheDocument();
    expect(screen.getByText('Contacting AI provider...')).toBeInTheDocument();
  });

  it('should not display submessage when not provided', () => {
    render(<LoadingOverlay isLoading={true} message="Loading..." />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    // Only the main message should be present
    const container = screen.getByText('Loading...').closest('div');
    expect(container?.querySelectorAll('p').length).toBe(0);
  });

  it('should use default message when not provided', () => {
    render(<LoadingOverlay isLoading={true} />);

    expect(screen.getByText('Processing...')).toBeInTheDocument();
  });

  it('should have backdrop with correct styling', () => {
    render(<LoadingOverlay isLoading={true} message="Loading..." />);

    const backdrop = screen.getByText('Loading...').closest('.fixed');
    expect(backdrop).toHaveClass('inset-0', 'z-50');
  });

  it('should render animated dots', () => {
    const { container } = render(<LoadingOverlay isLoading={true} message="Loading..." />);

    const dots = container.querySelectorAll('.animate-bounce');
    expect(dots.length).toBe(3);
  });

  it('should render spinner elements', () => {
    const { container } = render(<LoadingOverlay isLoading={true} message="Loading..." />);

    const spinners = container.querySelectorAll('.animate-spin');
    expect(spinners.length).toBeGreaterThan(0);
  });
});
