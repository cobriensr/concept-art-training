import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeContext } from '../contexts/ThemeContext';
import { ThemeProvider } from '../contexts/ThemeProvider';
import type { Brief } from '../types';
import { History } from './History';

// Wrapper component for tests that need ThemeProvider (dark mode - default)
const renderWithTheme = (ui: React.ReactElement) => {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
};

// Wrapper for light mode tests
const renderWithLightTheme = (ui: React.ReactElement) => {
  return render(
    <ThemeContext.Provider value={{ isDark: false, theme: 'light', toggleTheme: vi.fn() }}>
      {ui}
    </ThemeContext.Provider>
  );
};

describe('History', () => {
  const mockBrief: Brief = {
    id: '1',
    content: 'Test brief content',
    clientName: 'John Doe',
    companyName: 'Test Company',
    parameters: {
      designType: 'Character',
      difficulty: 'Medium',
      projectType: 'AAA Video Game',
      genre: 'Fantasy',
      tone: 'Epic',
      artStyle: 'Realistic',
      targetAudience: 'Adult (18+)',
      assetPriority: 'Hero Asset',
      deliverableType: '2D Illustration',
      technicalContext: 'Current-Gen Console',
      conditionalField1: 'Hero/Protagonist',
      conditionalField2: 'Athletic',
      conditionalField3: 'Adult (25-45)',
      era: '',
      culture: '',
      twist: '',
    },
    personality: { id: 'friendly', name: 'Friendly', desc: 'Warm and helpful' },
    createdAt: new Date().toISOString(),
    submitted: false,
    breakdown: {},
    qaHistory: [],
  };

  const defaultProps = {
    savedBriefs: [mockBrief],
    onLoadBrief: vi.fn(),
    onDeleteBrief: vi.fn(),
    onNewBrief: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render the history title', () => {
    renderWithTheme(<History {...defaultProps} />);
    expect(screen.getByText('Brief History')).toBeInTheDocument();
  });

  it('should show briefs count', () => {
    renderWithTheme(<History {...defaultProps} />);
    expect(screen.getByText('1 briefs saved')).toBeInTheDocument();
  });

  it('should render brief items', () => {
    renderWithTheme(<History {...defaultProps} />);
    expect(screen.getByText('Character')).toBeInTheDocument();
    expect(screen.getByText('Test Company')).toBeInTheDocument();
  });

  it('should show empty state when no briefs', () => {
    renderWithTheme(<History {...defaultProps} savedBriefs={[]} />);
    expect(screen.getByText('No saved briefs yet.')).toBeInTheDocument();
  });

  it('should call onNewBrief when generate button clicked in empty state', () => {
    const onNewBrief = vi.fn();
    renderWithTheme(<History {...defaultProps} savedBriefs={[]} onNewBrief={onNewBrief} />);

    fireEvent.click(screen.getByText('Generate Your First Brief'));
    expect(onNewBrief).toHaveBeenCalledTimes(1);
  });

  it('should call onLoadBrief when brief item clicked', () => {
    const onLoadBrief = vi.fn();
    renderWithTheme(<History {...defaultProps} onLoadBrief={onLoadBrief} />);

    fireEvent.click(screen.getByText('Character'));
    expect(onLoadBrief).toHaveBeenCalledWith(mockBrief);
  });

  it('should call onDeleteBrief when delete button clicked', () => {
    const onDeleteBrief = vi.fn();
    vi.spyOn(globalThis, 'confirm').mockReturnValue(true);

    renderWithTheme(<History {...defaultProps} onDeleteBrief={onDeleteBrief} />);

    const deleteButton = screen.getByLabelText('Delete brief');
    fireEvent.click(deleteButton);

    expect(onDeleteBrief).toHaveBeenCalledWith('1');
  });

  it('should not delete when confirm is cancelled', () => {
    const onDeleteBrief = vi.fn();
    vi.spyOn(globalThis, 'confirm').mockReturnValue(false);

    renderWithTheme(<History {...defaultProps} onDeleteBrief={onDeleteBrief} />);

    const deleteButton = screen.getByLabelText('Delete brief');
    fireEvent.click(deleteButton);

    expect(onDeleteBrief).not.toHaveBeenCalled();
  });

  it('should copy share link when share button clicked', () => {
    const mockClipboard = {
      writeText: vi.fn().mockResolvedValue(undefined),
    };
    Object.assign(navigator, { clipboard: mockClipboard });
    const alertSpy = vi.spyOn(globalThis, 'alert').mockImplementation(() => {});

    renderWithTheme(<History {...defaultProps} />);

    const shareButton = screen.getByLabelText('Share brief');
    fireEvent.click(shareButton);

    expect(mockClipboard.writeText).toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  it('should show difficulty badge with correct color for Easy', () => {
    const easyBrief = {
      ...mockBrief,
      parameters: { ...mockBrief.parameters, difficulty: 'Easy' as const },
    };
    renderWithTheme(<History {...defaultProps} savedBriefs={[easyBrief]} />);

    const badge = screen.getByText('Easy');
    expect(badge).toHaveClass('bg-green-900');
  });

  it('should show difficulty badge with correct color for Medium', () => {
    renderWithTheme(<History {...defaultProps} />);

    const badge = screen.getByText('Medium');
    expect(badge).toHaveClass('bg-yellow-900');
  });

  it('should show difficulty badge with correct color for Hard', () => {
    const hardBrief = {
      ...mockBrief,
      parameters: { ...mockBrief.parameters, difficulty: 'Hard' as const },
    };
    renderWithTheme(<History {...defaultProps} savedBriefs={[hardBrief]} />);

    const badge = screen.getByText('Hard');
    expect(badge).toHaveClass('bg-red-900');
  });

  it('should show completed indicator for submitted briefs', () => {
    const submittedBrief = { ...mockBrief, submitted: true };
    renderWithTheme(<History {...defaultProps} savedBriefs={[submittedBrief]} />);

    expect(screen.getByText('✓ Completed')).toBeInTheDocument();
  });

  describe('Light mode rendering', () => {
    it('should render title with light mode text color', () => {
      renderWithLightTheme(<History {...defaultProps} />);

      const title = screen.getByText('Brief History');
      expect(title).toHaveClass('text-gray-900');
    });

    it('should render briefs count with light mode text color', () => {
      renderWithLightTheme(<History {...defaultProps} />);

      const count = screen.getByText('1 briefs saved');
      expect(count).toHaveClass('text-gray-500');
    });

    it('should render empty state with light mode styles', () => {
      const { container } = renderWithLightTheme(<History {...defaultProps} savedBriefs={[]} />);

      const emptyContainer = container.querySelector('.bg-white');
      expect(emptyContainer).toBeInTheDocument();

      const message = screen.getByText('No saved briefs yet.');
      expect(message).toHaveClass('text-gray-500');
    });

    it('should render brief card with light mode styles', () => {
      const { container } = renderWithLightTheme(<History {...defaultProps} />);

      const card = container.querySelector('.bg-white');
      expect(card).toBeInTheDocument();
    });

    it('should render Easy difficulty badge with light mode colors', () => {
      const easyBrief = {
        ...mockBrief,
        parameters: { ...mockBrief.parameters, difficulty: 'Easy' as const },
      };
      renderWithLightTheme(<History {...defaultProps} savedBriefs={[easyBrief]} />);

      const badge = screen.getByText('Easy');
      expect(badge).toHaveClass('bg-green-100');
      expect(badge).toHaveClass('text-green-700');
    });

    it('should render Medium difficulty badge with light mode colors', () => {
      renderWithLightTheme(<History {...defaultProps} />);

      const badge = screen.getByText('Medium');
      expect(badge).toHaveClass('bg-yellow-100');
      expect(badge).toHaveClass('text-yellow-700');
    });

    it('should render Hard difficulty badge with light mode colors', () => {
      const hardBrief = {
        ...mockBrief,
        parameters: { ...mockBrief.parameters, difficulty: 'Hard' as const },
      };
      renderWithLightTheme(<History {...defaultProps} savedBriefs={[hardBrief]} />);

      const badge = screen.getByText('Hard');
      expect(badge).toHaveClass('bg-red-100');
      expect(badge).toHaveClass('text-red-700');
    });

    it('should render design type with light mode text color', () => {
      renderWithLightTheme(<History {...defaultProps} />);

      const designType = screen.getByText('Character');
      expect(designType).toHaveClass('text-gray-900');
    });

    it('should render company name with light mode text color', () => {
      renderWithLightTheme(<History {...defaultProps} />);

      const company = screen.getByText('Test Company');
      expect(company).toHaveClass('text-gray-500');
    });

    it('should render completed indicator with light mode color', () => {
      const submittedBrief = { ...mockBrief, submitted: true };
      renderWithLightTheme(<History {...defaultProps} savedBriefs={[submittedBrief]} />);

      const completed = screen.getByText('✓ Completed');
      expect(completed).toHaveClass('text-green-600');
    });

    it('should render action buttons with light mode hover styles', () => {
      renderWithLightTheme(<History {...defaultProps} />);

      const shareButton = screen.getByLabelText('Share brief');
      expect(shareButton).toHaveClass('text-gray-400');

      const deleteButton = screen.getByLabelText('Delete brief');
      expect(deleteButton).toHaveClass('text-gray-400');
    });

    it('should render metadata with light mode text color', () => {
      renderWithLightTheme(<History {...defaultProps} />);

      const metadata = screen.getByText(/Fantasy/);
      expect(metadata).toHaveClass('text-gray-500');
    });
  });
});
