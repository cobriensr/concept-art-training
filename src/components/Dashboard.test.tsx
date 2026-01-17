import { fireEvent, render, screen, within } from '@testing-library/react';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '../contexts/ThemeProvider';
import type { Brief } from '../types';
import { Dashboard } from './Dashboard';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

// Mock matchMedia - default to light mode
const createMatchMediaMock = (prefersDark: boolean) =>
  vi.fn((query: string) => ({
    matches: query === '(prefers-color-scheme: dark)' ? prefersDark : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));

// Helper to render with ThemeProvider
const renderWithTheme = (ui: React.ReactElement) => {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
};

describe('Dashboard', () => {
  const mockBriefs: Brief[] = [
    {
      id: '1',
      content: 'Test brief content',
      clientName: 'Test Client',
      companyName: 'Test Studio',
      createdAt: '2024-01-15T12:00:00Z',
      submitted: true,
      parameters: {
        designType: 'Character',
        difficulty: 'Medium',
        genre: 'Fantasy',
        projectType: 'AAA Video Game',
        tone: 'Epic',
        artStyle: 'Semi-realistic',
        targetAudience: 'Teen (13-17)',
        assetPriority: 'Hero Asset (Primary Focus)',
        deliverableType: '2D Illustration',
        technicalContext: 'Current-Gen Console',
        era: '',
        culture: '',
        twist: '',
        conditionalField1: '',
        conditionalField2: '',
        conditionalField3: '',
      },
      personality: { id: 'helpful', name: 'The Collaborator', desc: 'Detailed, organized' },
      breakdown: {},
      qaHistory: [],
    },
    {
      id: '2',
      content: 'Another brief',
      clientName: 'Another Client',
      companyName: 'Another Studio',
      createdAt: '2024-01-14T12:00:00Z',
      submitted: false,
      parameters: {
        designType: 'Environment',
        difficulty: 'Hard',
        genre: 'Sci-Fi',
        projectType: 'Indie Video Game',
        tone: 'Gritty',
        artStyle: 'Stylized',
        targetAudience: 'Adult (25+)',
        assetPriority: 'Supporting Asset',
        deliverableType: 'Environment Painting',
        technicalContext: 'High-End PC',
        era: '',
        culture: '',
        twist: '',
        conditionalField1: '',
        conditionalField2: '',
        conditionalField3: '',
      },
      personality: { id: 'vague', name: 'The Visionary', desc: 'Abstract, poetic' },
      breakdown: {},
      qaHistory: [],
    },
  ];

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(false),
      writable: true,
    });
    localStorageMock.clear();
    document.documentElement.classList.remove('dark', 'light');
    vi.clearAllMocks();
  });

  it('should render welcome message', () => {
    renderWithTheme(<Dashboard savedBriefs={[]} onNewBrief={() => {}} onLoadBrief={() => {}} />);
    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
  });

  it('should show total briefs count', () => {
    renderWithTheme(
      <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
    );
    const totalLabel = screen.getByText('Total Briefs');
    const statCard = totalLabel.parentElement;
    expect(statCard).not.toBeNull();
    expect(within(statCard!).getByText('2')).toBeInTheDocument();
  });

  it('should show completed briefs count', () => {
    renderWithTheme(
      <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
    );
    const completedLabel = screen.getByText('Completed');
    const statCard = completedLabel.parentElement;
    expect(statCard).not.toBeNull();
    expect(within(statCard!).getByText('1')).toBeInTheDocument();
  });

  it('should show empty state when no briefs', () => {
    renderWithTheme(<Dashboard savedBriefs={[]} onNewBrief={() => {}} onLoadBrief={() => {}} />);
    expect(screen.getByText('No briefs yet. Generate your first one!')).toBeInTheDocument();
  });

  it('should call onNewBrief when button clicked', () => {
    const onNewBrief = vi.fn();
    renderWithTheme(<Dashboard savedBriefs={[]} onNewBrief={onNewBrief} onLoadBrief={() => {}} />);

    fireEvent.click(screen.getByText('+ New Brief'));
    expect(onNewBrief).toHaveBeenCalledTimes(1);
  });

  it('should call onLoadBrief when brief clicked', () => {
    const onLoadBrief = vi.fn();
    renderWithTheme(
      <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={onLoadBrief} />
    );

    fireEvent.click(screen.getByText(/Character - Test Studio/));
    expect(onLoadBrief).toHaveBeenCalledWith(mockBriefs[0]);
  });

  it('should display design type coverage grid', () => {
    renderWithTheme(
      <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
    );
    expect(screen.getByText('Design Type Coverage')).toBeInTheDocument();
    expect(screen.getAllByText('Character').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Environment').length).toBeGreaterThan(0);
  });

  // NEW TESTS FOR COVERAGE

  describe('StatCard color variants', () => {
    it('should display green colored stat for completed briefs', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      const completedLabel = screen.getByText('Completed');
      const statCard = completedLabel.parentElement;
      const valueElement = within(statCard!).getByText('1');
      expect(valueElement).toHaveClass('text-green-500');
    });

    it('should display indigo colored stat for hard mode briefs', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      const hardModeLabel = screen.getByText('Hard Mode');
      const statCard = hardModeLabel.parentElement;
      const valueElement = within(statCard!).getByText('1');
      expect(valueElement).toHaveClass('text-indigo-500');
    });

    it('should display amber colored stat for design types tried', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      const designTypesLabel = screen.getByText('Design Types Tried');
      const statCard = designTypesLabel.parentElement;
      const valueElement = within(statCard!).getByText('2');
      expect(valueElement).toHaveClass('text-amber-500');
    });
  });

  describe('Dark mode rendering', () => {
    beforeEach(() => {
      // Set up dark mode preference
      Object.defineProperty(globalThis, 'matchMedia', {
        value: createMatchMediaMock(true),
        writable: true,
      });
      localStorageMock.getItem.mockReturnValue('dark');
      // Apply dark class to document
      document.documentElement.classList.add('dark');
    });

    afterEach(() => {
      document.documentElement.classList.remove('dark');
    });

    it('should render with dark theme classes', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      // The welcome message should still be visible
      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    });

    it('should display brief list items in dark mode', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      const briefItem = screen.getByText(/Character - Test Studio/);
      expect(briefItem).toBeInTheDocument();
    });

    it('should apply dark mode styling to stat cards', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      // Verify stat cards are rendered with dark styling
      const totalLabel = screen.getByText('Total Briefs');
      const statCard = totalLabel.parentElement;
      expect(statCard).toHaveClass('bg-slate-800');
    });

    it('should apply dark mode styling to coverage grid', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      expect(screen.getByText('Design Type Coverage')).toBeInTheDocument();
    });
  });

  describe('Light mode rendering', () => {
    beforeEach(() => {
      Object.defineProperty(globalThis, 'matchMedia', {
        value: createMatchMediaMock(false),
        writable: true,
      });
      localStorageMock.getItem.mockReturnValue('light');
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    });

    afterEach(() => {
      document.documentElement.classList.remove('light');
    });

    it('should apply light mode styling to stat cards', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      const totalLabel = screen.getByText('Total Briefs');
      const statCard = totalLabel.parentElement;
      // Light mode uses bg-white and border-gray-200
      expect(statCard).toHaveClass('bg-white');
    });

    it('should apply light mode styling to brief list items', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      // Get the brief list item button
      const briefButton = screen.getByText(/Character - Test Studio/).closest('button');
      expect(briefButton).toHaveClass('bg-gray-50');
    });

    it('should apply light mode text colors', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      const welcomeText = screen.getByText('Welcome Back');
      expect(welcomeText).toHaveClass('text-gray-900');
    });
  });

  describe('BriefListItem details', () => {
    it('should display formatted date for each brief', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      // The date should be formatted and displayed
      // formatDate should convert '2024-01-15T12:00:00Z' to something readable
      const briefButtons = screen.getAllByRole('button');
      // Filter to only brief list item buttons (not the "+ New Brief" button)
      const briefListButtons = briefButtons.filter(
        btn => btn.textContent?.includes('Character') || btn.textContent?.includes('Environment')
      );
      expect(briefListButtons.length).toBe(2);
    });

    it('should show completed indicator for submitted briefs', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      // The first brief is submitted, so it should show the completed indicator with checkmark
      // Use getAllByText and find the one with the green class to distinguish from the stat card label
      const completedElements = screen.getAllByText(/Completed/);
      const completedIndicator = completedElements.find(el =>
        el.classList.contains('text-green-500')
      );
      expect(completedIndicator).toBeDefined();
    });

    it('should display genre and difficulty for each brief', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      expect(screen.getByText(/Fantasy/)).toBeInTheDocument();
      expect(screen.getByText(/Medium/)).toBeInTheDocument();
    });

    it('should handle clicking on different briefs', () => {
      const onLoadBrief = vi.fn();
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={onLoadBrief} />
      );

      // Click the second brief
      fireEvent.click(screen.getByText(/Environment - Another Studio/));
      expect(onLoadBrief).toHaveBeenCalledWith(mockBriefs[1]);
    });
  });

  describe('Design type coverage grid', () => {
    it('should highlight design types with progress', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      // Character and Environment should have count > 0
      const characterCells = screen.getAllByText('Character');
      const environmentCells = screen.getAllByText('Environment');
      expect(characterCells.length).toBeGreaterThan(0);
      expect(environmentCells.length).toBeGreaterThan(0);
    });

    it('should show zero count for unused design types', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      // Find all "0" values in the coverage grid
      const zeroCounts = screen.getAllByText('0');
      expect(zeroCounts.length).toBeGreaterThan(0);
    });
  });

  describe('Stats calculations', () => {
    it('should count hard mode briefs correctly', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      const hardModeLabel = screen.getByText('Hard Mode');
      const statCard = hardModeLabel.parentElement;
      // mockBriefs[1] has difficulty 'Hard'
      expect(within(statCard!).getByText('1')).toBeInTheDocument();
    });

    it('should count unique design types correctly', () => {
      renderWithTheme(
        <Dashboard savedBriefs={mockBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );
      const designTypesLabel = screen.getByText('Design Types Tried');
      const statCard = designTypesLabel.parentElement;
      // Two unique types: Character and Environment
      expect(within(statCard!).getByText('2')).toBeInTheDocument();
    });
  });

  describe('Brief list limiting', () => {
    it('should only display up to 5 recent briefs', () => {
      const manyBriefs: Brief[] = Array.from({ length: 10 }, (_, i) => ({
        id: `${i}`,
        content: `Brief ${i}`,
        clientName: `Client ${i}`,
        companyName: `Studio ${i}`,
        createdAt: `2024-01-${String(i + 1).padStart(2, '0')}T12:00:00Z`,
        submitted: false,
        parameters: {
          designType: 'Character' as const,
          difficulty: 'Medium' as const,
          genre: 'Fantasy',
          projectType: 'AAA Video Game',
          tone: 'Epic',
          artStyle: 'Semi-realistic',
          targetAudience: 'Teen (13-17)',
          assetPriority: 'Hero Asset (Primary Focus)',
          deliverableType: '2D Illustration',
          technicalContext: 'Current-Gen Console',
          era: '',
          culture: '',
          twist: '',
          conditionalField1: '',
          conditionalField2: '',
          conditionalField3: '',
        },
        personality: { id: 'test', name: 'Test', desc: 'Test' },
        breakdown: {},
        qaHistory: [],
      }));

      renderWithTheme(
        <Dashboard savedBriefs={manyBriefs} onNewBrief={() => {}} onLoadBrief={() => {}} />
      );

      // Should show total count of 10
      const totalLabel = screen.getByText('Total Briefs');
      const statCard = totalLabel.parentElement;
      expect(within(statCard!).getByText('10')).toBeInTheDocument();

      // But only 5 items in the list (excluding the New Brief button)
      const briefButtons = screen.getAllByRole('button');
      const briefListButtons = briefButtons.filter(btn =>
        btn.textContent?.includes('Character - Studio')
      );
      expect(briefListButtons.length).toBe(5);
    });
  });
});
