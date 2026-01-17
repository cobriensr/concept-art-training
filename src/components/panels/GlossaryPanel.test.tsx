import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GlossaryPanel } from './GlossaryPanel';

describe('GlossaryPanel', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
  };

  it('should not render when closed', () => {
    render(<GlossaryPanel isOpen={false} onClose={() => {}} />);
    expect(screen.queryByText('Terminology Glossary')).not.toBeInTheDocument();
  });

  it('should render when open', () => {
    render(<GlossaryPanel {...defaultProps} />);
    expect(screen.getByText(/Terminology Glossary/)).toBeInTheDocument();
  });

  it('should render search input', () => {
    render(<GlossaryPanel {...defaultProps} />);
    expect(screen.getByPlaceholderText('Search terms...')).toBeInTheDocument();
  });

  it('should display glossary terms', () => {
    render(<GlossaryPanel {...defaultProps} />);
    expect(screen.getByText('silhouette')).toBeInTheDocument();
    expect(screen.getByText('value')).toBeInTheDocument();
  });

  it('should filter terms when searching', async () => {
    const user = userEvent.setup();
    render(<GlossaryPanel {...defaultProps} />);

    const searchInput = screen.getByPlaceholderText('Search terms...');
    await user.type(searchInput, 'color');

    expect(screen.getByText('complementary colors')).toBeInTheDocument();
    expect(screen.getByText('analogous colors')).toBeInTheDocument();
    expect(screen.queryByText('silhouette')).not.toBeInTheDocument();
  });

  it('should show no results message', async () => {
    const user = userEvent.setup();
    render(<GlossaryPanel {...defaultProps} />);

    const searchInput = screen.getByPlaceholderText('Search terms...');
    await user.type(searchInput, 'xyznonexistent');

    expect(screen.getByText(/No terms found/)).toBeInTheDocument();
  });

  it('should call onClose when close button clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<GlossaryPanel isOpen={true} onClose={onClose} />);

    await user.click(screen.getByLabelText('Close modal'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should display term definitions', () => {
    render(<GlossaryPanel {...defaultProps} />);
    expect(screen.getByText(/overall outline or shape/)).toBeInTheDocument();
  });

  it('should be case insensitive when searching', async () => {
    const user = userEvent.setup();
    render(<GlossaryPanel {...defaultProps} />);

    const searchInput = screen.getByPlaceholderText('Search terms...');
    await user.type(searchInput, 'SILHOUETTE');

    expect(screen.getByText('silhouette')).toBeInTheDocument();
  });

  it('should clear search and show all terms', async () => {
    const user = userEvent.setup();
    render(<GlossaryPanel {...defaultProps} />);

    const searchInput = screen.getByPlaceholderText('Search terms...');
    await user.type(searchInput, 'color');
    await user.clear(searchInput);

    expect(screen.getByText('silhouette')).toBeInTheDocument();
    expect(screen.getByText('value')).toBeInTheDocument();
  });

  it('should have accessible search input', () => {
    render(<GlossaryPanel {...defaultProps} />);
    const searchInput = screen.getByLabelText('Search glossary terms');
    expect(searchInput).toBeInTheDocument();
  });
});
