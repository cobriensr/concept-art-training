import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Toast } from './Toast';
import { ToastContainer } from './Toast';

describe('ToastContainer', () => {
  const mockOnRemove = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    mockOnRemove.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render nothing when toasts array is empty', () => {
    const { container } = render(<ToastContainer toasts={[]} onRemove={mockOnRemove} />);

    expect(container.querySelector('.fixed')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('should render a success toast', () => {
    const toasts: Toast[] = [{ id: '1', type: 'success', message: 'Operation successful!' }];

    render(<ToastContainer toasts={toasts} onRemove={mockOnRemove} />);

    expect(screen.getByText('Operation successful!')).toBeInTheDocument();
    expect(screen.getByText('✓')).toBeInTheDocument();
  });

  it('should render an error toast', () => {
    const toasts: Toast[] = [{ id: '1', type: 'error', message: 'Something went wrong!' }];

    render(<ToastContainer toasts={toasts} onRemove={mockOnRemove} />);

    expect(screen.getByText('Something went wrong!')).toBeInTheDocument();
  });

  it('should render an info toast', () => {
    const toasts: Toast[] = [{ id: '1', type: 'info', message: 'Here is some information' }];

    render(<ToastContainer toasts={toasts} onRemove={mockOnRemove} />);

    expect(screen.getByText('Here is some information')).toBeInTheDocument();
    expect(screen.getByText('ℹ')).toBeInTheDocument();
  });

  it('should render a warning toast', () => {
    const toasts: Toast[] = [{ id: '1', type: 'warning', message: 'Warning message' }];

    render(<ToastContainer toasts={toasts} onRemove={mockOnRemove} />);

    expect(screen.getByText('Warning message')).toBeInTheDocument();
    expect(screen.getByText('⚠')).toBeInTheDocument();
  });

  it('should render multiple toasts', () => {
    const toasts: Toast[] = [
      { id: '1', type: 'success', message: 'First toast' },
      { id: '2', type: 'error', message: 'Second toast' },
      { id: '3', type: 'info', message: 'Third toast' },
    ];

    render(<ToastContainer toasts={toasts} onRemove={mockOnRemove} />);

    expect(screen.getByText('First toast')).toBeInTheDocument();
    expect(screen.getByText('Second toast')).toBeInTheDocument();
    expect(screen.getByText('Third toast')).toBeInTheDocument();
  });

  it('should auto-remove toast after default duration', () => {
    const toasts: Toast[] = [{ id: '1', type: 'success', message: 'Auto dismiss test' }];

    render(<ToastContainer toasts={toasts} onRemove={mockOnRemove} />);

    expect(mockOnRemove).not.toHaveBeenCalled();

    // Fast-forward past the default 4000ms duration
    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(mockOnRemove).toHaveBeenCalledWith('1');
  });

  it('should auto-remove toast after custom duration', () => {
    const toasts: Toast[] = [
      { id: '1', type: 'success', message: 'Custom duration', duration: 2000 },
    ];

    render(<ToastContainer toasts={toasts} onRemove={mockOnRemove} />);

    act(() => {
      vi.advanceTimersByTime(1999);
    });
    expect(mockOnRemove).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(mockOnRemove).toHaveBeenCalledWith('1');
  });

  it('should have dismiss button with correct aria-label', () => {
    const toasts: Toast[] = [{ id: '1', type: 'success', message: 'Test toast' }];

    render(<ToastContainer toasts={toasts} onRemove={mockOnRemove} />);

    expect(screen.getByLabelText('Dismiss')).toBeInTheDocument();
  });

  it('should call onRemove when dismiss button is clicked', async () => {
    vi.useRealTimers(); // Need real timers for userEvent
    const user = userEvent.setup();
    const toasts: Toast[] = [{ id: 'test-id', type: 'success', message: 'Dismissable toast' }];

    render(<ToastContainer toasts={toasts} onRemove={mockOnRemove} />);

    await user.click(screen.getByLabelText('Dismiss'));

    // Wait for the exit animation timeout (300ms)
    await new Promise(resolve => setTimeout(resolve, 350));

    expect(mockOnRemove).toHaveBeenCalledWith('test-id');
  });

  it('should be positioned in bottom-right corner', () => {
    const toasts: Toast[] = [{ id: '1', type: 'success', message: 'Position test' }];

    const { container } = render(<ToastContainer toasts={toasts} onRemove={mockOnRemove} />);

    const toastContainer = container.firstChild;
    expect(toastContainer).toHaveClass('fixed', 'bottom-4', 'right-4');
  });
});
