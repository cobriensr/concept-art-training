import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeContext } from '../contexts/ThemeContext';
import { ThemeProvider } from '../contexts/ThemeProvider';
import type {
  AiComparisonData,
  BreakdownData,
  Brief,
  ChatMessage,
  ResearchSuggestions,
} from '../types';
import { Workspace } from './Workspace';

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

describe('Workspace', () => {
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

  const mockBreakdown: BreakdownData = {};

  const defaultProps = {
    brief: mockBrief,
    breakdown: mockBreakdown,
    onBreakdownChange: vi.fn(),
    qaMessages: [] as ChatMessage[],
    qaInput: '',
    onQaInputChange: vi.fn(),
    onQaSubmit: vi.fn(),
    isQaLoading: false,
    researchSuggestions: null,
    onGenerateResearch: vi.fn(),
    aiComparison: null,
    hasSubmitted: false,
    onSubmit: vi.fn(),
    onNewBrief: vi.fn(),
    isLoading: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render brief header', () => {
    renderWithTheme(<Workspace {...defaultProps} />);
    expect(screen.getByText('Character Brief')).toBeInTheDocument();
  });

  it('should show difficulty in header', () => {
    renderWithTheme(<Workspace {...defaultProps} />);
    expect(screen.getByText(/Medium Difficulty/)).toBeInTheDocument();
  });

  it('should render all tabs', () => {
    renderWithTheme(<Workspace {...defaultProps} />);
    // Use getAllByText since "Brief" appears in header and tab
    expect(screen.getAllByText(/Brief/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Breakdown/)).toBeInTheDocument();
    expect(screen.getByText(/Ask Client/)).toBeInTheDocument();
    expect(screen.getByText(/Research/)).toBeInTheDocument();
  });

  it('should show locked Results tab when not submitted', () => {
    renderWithTheme(<Workspace {...defaultProps} hasSubmitted={false} />);
    expect(screen.getByText(/🔒 Results/)).toBeInTheDocument();
  });

  it('should show unlocked Results tab when submitted', () => {
    renderWithTheme(<Workspace {...defaultProps} hasSubmitted={true} />);
    const resultsTab = screen.getByRole('button', { name: /Results/ });
    expect(resultsTab).not.toBeDisabled();
  });

  it('should render brief content in Brief tab', () => {
    renderWithTheme(<Workspace {...defaultProps} />);
    expect(screen.getByText('Test brief content')).toBeInTheDocument();
  });

  it('should show client name and initials', () => {
    renderWithTheme(<Workspace {...defaultProps} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('should call onSubmit when submit button clicked', () => {
    const onSubmit = vi.fn();
    renderWithTheme(<Workspace {...defaultProps} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByText('✓ Submit & Compare'));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('should hide submit button after submission', () => {
    renderWithTheme(<Workspace {...defaultProps} hasSubmitted={true} />);
    expect(screen.queryByText('✓ Submit & Compare')).not.toBeInTheDocument();
  });

  it('should switch to Breakdown tab', () => {
    renderWithTheme(<Workspace {...defaultProps} />);

    fireEvent.click(screen.getByText(/Breakdown/));
    expect(screen.getByText(/Break down the brief into categories/)).toBeInTheDocument();
  });

  it('should render breakdown categories', () => {
    renderWithTheme(<Workspace {...defaultProps} />);

    fireEvent.click(screen.getByText(/Breakdown/));
    expect(screen.getByText(/Silhouette/)).toBeInTheDocument();
  });

  it('should call onBreakdownChange when typing in breakdown', () => {
    const onBreakdownChange = vi.fn();
    renderWithTheme(<Workspace {...defaultProps} onBreakdownChange={onBreakdownChange} />);

    fireEvent.click(screen.getByText(/Breakdown/));
    const textareas = screen.getAllByRole('textbox');
    expect(textareas.length).toBeGreaterThan(0);
    fireEvent.change(textareas[0]!, { target: { value: 'Test note' } });

    expect(onBreakdownChange).toHaveBeenCalled();
  });

  it('should show empty state when no brief', () => {
    renderWithTheme(<Workspace {...defaultProps} brief={null} />);
    expect(screen.getByText(/No active brief/)).toBeInTheDocument();
  });

  it('should call onNewBrief from empty state', () => {
    const onNewBrief = vi.fn();
    renderWithTheme(<Workspace {...defaultProps} brief={null} onNewBrief={onNewBrief} />);

    fireEvent.click(screen.getByText('Generate New Brief'));
    expect(onNewBrief).toHaveBeenCalledTimes(1);
  });

  it('should switch to Q&A tab', () => {
    renderWithTheme(<Workspace {...defaultProps} />);

    fireEvent.click(screen.getByText(/Ask Client/));
    expect(screen.getByText(/Ask John Doe clarifying questions/)).toBeInTheDocument();
  });

  it('should show personality in Q&A tab', () => {
    renderWithTheme(<Workspace {...defaultProps} />);

    fireEvent.click(screen.getByText(/Ask Client/));
    expect(screen.getByText(/Personality: Friendly/)).toBeInTheDocument();
  });

  it('should call onQaSubmit when sending message', () => {
    const onQaSubmit = vi.fn();
    renderWithTheme(
      <Workspace {...defaultProps} qaInput="Test question" onQaSubmit={onQaSubmit} />
    );

    fireEvent.click(screen.getByText(/Ask Client/));
    fireEvent.click(screen.getByText('Send'));

    expect(onQaSubmit).toHaveBeenCalledTimes(1);
  });

  it('should disable send button when input empty', () => {
    renderWithTheme(<Workspace {...defaultProps} qaInput="" />);

    fireEvent.click(screen.getByText(/Ask Client/));
    expect(screen.getByText('Send')).toBeDisabled();
  });

  it('should show Q&A loading state', () => {
    renderWithTheme(<Workspace {...defaultProps} isQaLoading={true} />);

    fireEvent.click(screen.getByText(/Ask Client/));
    expect(screen.getByText('Typing...')).toBeInTheDocument();
  });

  it('should render Q&A messages', () => {
    const messages: ChatMessage[] = [
      { role: 'user', content: 'User message' },
      { role: 'assistant', content: 'Assistant reply' },
    ];
    renderWithTheme(<Workspace {...defaultProps} qaMessages={messages} />);

    fireEvent.click(screen.getByText(/Ask Client/));
    expect(screen.getByText('User message')).toBeInTheDocument();
    expect(screen.getByText('Assistant reply')).toBeInTheDocument();
  });

  it('should call onGenerateResearch when Research tab clicked', () => {
    const onGenerateResearch = vi.fn();
    renderWithTheme(<Workspace {...defaultProps} onGenerateResearch={onGenerateResearch} />);

    fireEvent.click(screen.getByText(/Research/));
    expect(onGenerateResearch).toHaveBeenCalledTimes(1);
  });

  it('should show research loading state', () => {
    renderWithTheme(<Workspace {...defaultProps} isLoading={true} />);

    fireEvent.click(screen.getByText(/Research/));
    expect(screen.getByText(/Generating research suggestions/)).toBeInTheDocument();
  });

  it('should display research suggestions', () => {
    const suggestions: ResearchSuggestions = {
      historical: ['Historical item 1'],
      visual: ['Visual item 1'],
      technical: ['Technical item 1'],
      inspiration: ['Inspiration item 1'],
    };
    renderWithTheme(<Workspace {...defaultProps} researchSuggestions={suggestions} />);

    fireEvent.click(screen.getByText(/Research/));
    expect(screen.getByText('Historical item 1')).toBeInTheDocument();
  });

  it('should copy share link when Share button clicked', () => {
    const mockClipboard = {
      writeText: vi.fn().mockResolvedValue(undefined),
    };
    Object.assign(navigator, { clipboard: mockClipboard });
    const alertSpy = vi.spyOn(globalThis, 'alert').mockImplementation(() => {});

    renderWithTheme(<Workspace {...defaultProps} />);

    fireEvent.click(screen.getByText('🔗 Share'));
    expect(mockClipboard.writeText).toHaveBeenCalled();

    alertSpy.mockRestore();
  });

  it('should not copy share link when no brief', () => {
    const mockClipboard = {
      writeText: vi.fn().mockResolvedValue(undefined),
    };
    Object.assign(navigator, { clipboard: mockClipboard });

    renderWithTheme(<Workspace {...defaultProps} brief={null} />);
    // No share button when no brief
    expect(screen.queryByText('🔗 Share')).not.toBeInTheDocument();
  });

  it('should submit Q&A on Enter key press', () => {
    const onQaSubmit = vi.fn();
    renderWithTheme(<Workspace {...defaultProps} qaInput="Test" onQaSubmit={onQaSubmit} />);

    fireEvent.click(screen.getByText(/Ask Client/));
    const input = screen.getByPlaceholderText(/Ask a clarifying question/);
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onQaSubmit).toHaveBeenCalledTimes(1);
  });

  it('should not submit Q&A on Shift+Enter', () => {
    const onQaSubmit = vi.fn();
    renderWithTheme(<Workspace {...defaultProps} qaInput="Test" onQaSubmit={onQaSubmit} />);

    fireEvent.click(screen.getByText(/Ask Client/));
    const input = screen.getByPlaceholderText(/Ask a clarifying question/);
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: true });

    expect(onQaSubmit).not.toHaveBeenCalled();
  });

  it('should show Easy difficulty with green badge', () => {
    const easyBrief = {
      ...mockBrief,
      parameters: { ...mockBrief.parameters, difficulty: 'Easy' as const },
    };
    renderWithTheme(<Workspace {...defaultProps} brief={easyBrief} />);

    const badge = screen.getByText('Easy');
    // Dark mode is default, so check for dark mode green classes
    expect(badge).toHaveClass('bg-green-900');
  });

  it('should show Hard difficulty with red badge', () => {
    const hardBrief = {
      ...mockBrief,
      parameters: { ...mockBrief.parameters, difficulty: 'Hard' as const },
    };
    renderWithTheme(<Workspace {...defaultProps} brief={hardBrief} />);

    const badge = screen.getByText('Hard');
    // Dark mode is default, so check for dark mode red classes
    expect(badge).toHaveClass('bg-red-900');
  });

  it('should switch to Results tab when submitted', () => {
    renderWithTheme(<Workspace {...defaultProps} hasSubmitted={true} />);

    fireEvent.click(screen.getByRole('button', { name: /Results/ }));
    expect(screen.getByText(/Hidden Parameters/)).toBeInTheDocument();
  });

  it('should display hidden parameters in Results tab', () => {
    renderWithTheme(<Workspace {...defaultProps} hasSubmitted={true} />);

    fireEvent.click(screen.getByRole('button', { name: /Results/ }));
    expect(screen.getByText('Character')).toBeInTheDocument();
    expect(screen.getByText('Fantasy')).toBeInTheDocument();
  });

  it('should display AI comparison in Results tab', () => {
    const aiComparison: AiComparisonData = {
      silhouette: ['AI silhouette suggestion'],
      color: ['AI color suggestion'],
    };
    renderWithTheme(
      <Workspace {...defaultProps} hasSubmitted={true} aiComparison={aiComparison} />
    );

    fireEvent.click(screen.getByRole('button', { name: /Results/ }));
    expect(screen.getByText('AI silhouette suggestion')).toBeInTheDocument();
  });

  it('should show Empty for missing breakdown in Results tab', () => {
    const aiComparison: AiComparisonData = {
      silhouette: ['AI suggestion'],
    };
    renderWithTheme(
      <Workspace {...defaultProps} hasSubmitted={true} aiComparison={aiComparison} breakdown={{}} />
    );

    fireEvent.click(screen.getByRole('button', { name: /Results/ }));
    expect(screen.getAllByText('Empty').length).toBeGreaterThan(0);
  });

  it('should not allow clicking disabled Results tab', () => {
    const onSubmit = vi.fn();
    renderWithTheme(<Workspace {...defaultProps} hasSubmitted={false} onSubmit={onSubmit} />);

    const resultsTab = screen.getByText(/🔒 Results/);
    fireEvent.click(resultsTab);

    // Should still be on Brief tab, not showing Results content
    expect(screen.queryByText(/Hidden Parameters/)).not.toBeInTheDocument();
  });

  it('should show generate button when no research suggestions', () => {
    renderWithTheme(<Workspace {...defaultProps} researchSuggestions={null} />);

    fireEvent.click(screen.getByText(/Research/));
    expect(screen.getByText('Generate Suggestions')).toBeInTheDocument();
  });

  it('should call onGenerateResearch when Generate Suggestions button clicked', () => {
    const onGenerateResearch = vi.fn();
    renderWithTheme(
      <Workspace
        {...defaultProps}
        researchSuggestions={null}
        onGenerateResearch={onGenerateResearch}
      />
    );

    fireEvent.click(screen.getByText(/Research/));
    // Tab click also calls onGenerateResearch, so it's called once already
    fireEvent.click(screen.getByText('Generate Suggestions'));

    expect(onGenerateResearch).toHaveBeenCalledTimes(2);
  });

  it('should update Q&A input when typing', () => {
    const onQaInputChange = vi.fn();
    renderWithTheme(<Workspace {...defaultProps} onQaInputChange={onQaInputChange} />);

    fireEvent.click(screen.getByText(/Ask Client/));
    const input = screen.getByPlaceholderText(/Ask a clarifying question/);
    fireEvent.change(input, { target: { value: 'New question' } });

    expect(onQaInputChange).toHaveBeenCalledWith('New question');
  });

  it('should not submit on other key presses', () => {
    const onQaSubmit = vi.fn();
    renderWithTheme(<Workspace {...defaultProps} qaInput="Test" onQaSubmit={onQaSubmit} />);

    fireEvent.click(screen.getByText(/Ask Client/));
    const input = screen.getByPlaceholderText(/Ask a clarifying question/);
    fireEvent.keyDown(input, { key: 'a' });

    expect(onQaSubmit).not.toHaveBeenCalled();
  });

  describe('Light mode rendering', () => {
    it('should render header with light mode styles', () => {
      const { container } = renderWithLightTheme(<Workspace {...defaultProps} />);

      // Check for light mode header container
      const header = container.querySelector('.bg-white');
      expect(header).toBeInTheDocument();
    });

    it('should render title with light mode text color', () => {
      renderWithLightTheme(<Workspace {...defaultProps} />);

      const title = screen.getByText('Character Brief');
      expect(title).toHaveClass('text-gray-900');
    });

    it('should render subtitle with light mode text color', () => {
      renderWithLightTheme(<Workspace {...defaultProps} />);

      // Test Company appears in both header and brief content, check both have correct styles
      const subtitles = screen.getAllByText(/Test Company/);
      expect(subtitles.length).toBeGreaterThanOrEqual(1);
      subtitles.forEach(subtitle => {
        expect(subtitle).toHaveClass('text-gray-500');
      });
    });

    it('should render Easy difficulty badge with light mode colors', () => {
      const easyBrief = {
        ...mockBrief,
        parameters: { ...mockBrief.parameters, difficulty: 'Easy' as const },
      };
      renderWithLightTheme(<Workspace {...defaultProps} brief={easyBrief} />);

      const badge = screen.getByText('Easy');
      expect(badge).toHaveClass('bg-green-100');
      expect(badge).toHaveClass('text-green-700');
    });

    it('should render Medium difficulty badge with light mode colors', () => {
      renderWithLightTheme(<Workspace {...defaultProps} />);

      const badge = screen.getByText('Medium');
      expect(badge).toHaveClass('bg-yellow-100');
      expect(badge).toHaveClass('text-yellow-700');
    });

    it('should render Hard difficulty badge with light mode colors', () => {
      const hardBrief = {
        ...mockBrief,
        parameters: { ...mockBrief.parameters, difficulty: 'Hard' as const },
      };
      renderWithLightTheme(<Workspace {...defaultProps} brief={hardBrief} />);

      const badge = screen.getByText('Hard');
      expect(badge).toHaveClass('bg-red-100');
      expect(badge).toHaveClass('text-red-700');
    });

    it('should render brief content with light mode prose styles', () => {
      const { container } = renderWithLightTheme(<Workspace {...defaultProps} />);

      const prose = container.querySelector('.prose-slate');
      expect(prose).toBeInTheDocument();
    });

    it('should render client name with light mode text color', () => {
      renderWithLightTheme(<Workspace {...defaultProps} />);

      const clientName = screen.getByText('John Doe');
      expect(clientName).toHaveClass('text-gray-900');
    });

    it('should render tabs with light mode inactive styles', () => {
      renderWithLightTheme(<Workspace {...defaultProps} />);

      const breakdownTab = screen.getByText(/Breakdown/).closest('button');
      expect(breakdownTab).toHaveClass('bg-gray-100');
      expect(breakdownTab).toHaveClass('text-gray-600');
    });

    it('should render breakdown tab with light mode styles', () => {
      renderWithLightTheme(<Workspace {...defaultProps} />);

      fireEvent.click(screen.getByText(/Breakdown/));

      const description = screen.getByText(/Break down the brief into categories/);
      expect(description).toHaveClass('text-gray-600');
    });

    it('should render Q&A tab with light mode styles', () => {
      renderWithLightTheme(<Workspace {...defaultProps} />);

      fireEvent.click(screen.getByText(/Ask Client/));

      const input = screen.getByPlaceholderText(/Ask a clarifying question/);
      expect(input).toHaveClass('bg-white');
      expect(input).toHaveClass('text-gray-900');
    });

    it('should render research tab with light mode styles', () => {
      const suggestions: ResearchSuggestions = {
        historical: ['Historical item 1'],
        visual: ['Visual item 1'],
        technical: ['Technical item 1'],
        inspiration: ['Inspiration item 1'],
      };
      renderWithLightTheme(<Workspace {...defaultProps} researchSuggestions={suggestions} />);

      fireEvent.click(screen.getByText(/Research/));

      const item = screen.getByText('Historical item 1');
      expect(item).toHaveClass('text-gray-700');
    });

    it('should render results tab with light mode styles', () => {
      renderWithLightTheme(<Workspace {...defaultProps} hasSubmitted={true} />);

      fireEvent.click(screen.getByRole('button', { name: /Results/ }));

      const header = screen.getByText(/Hidden Parameters/);
      expect(header).toHaveClass('text-indigo-800');
    });

    it('should render empty state with light mode styles', () => {
      renderWithLightTheme(<Workspace {...defaultProps} brief={null} />);

      const message = screen.getByText(/No active brief/);
      expect(message).toHaveClass('text-gray-500');
    });
  });
});
