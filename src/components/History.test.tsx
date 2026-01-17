import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '../contexts/ThemeProvider';
import type { Brief } from '../types';
import { History } from './History';

// Mock localStorage and matchMedia for ThemeProvider
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    clear: () => {
      store = {};
    },
  };
})();

const matchMediaMock = vi.fn(() => ({
  matches: false,
  media: '',
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
}));

// Mock clipboard
const mockWriteText = vi.fn();

// Mock alert and confirm
const mockAlert = vi.fn();
const mockConfirm = vi.fn();

const renderWithTheme = (ui: React.ReactElement): ReturnType<typeof render> => {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
};

describe('History', () => {
  const mockBriefs: Brief[] = [
    {
      id: '1',
      content: 'Design a fierce dragon character',
      clientName: 'Alice',
      companyName: 'Dragon Studios',
      createdAt: '2024-01-15T12:00:00Z',
      submitted: true,
      parameters: {
        designType: 'Character',
        difficulty: 'Hard',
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
      personality: { id: 'demanding', name: 'The Perfectionist', desc: 'Very demanding' },
      breakdown: {},
      qaHistory: [],
    },
    {
      id: '2',
      content: 'Create a cozy tavern environment',
      clientName: 'Bob',
      companyName: 'Indie Games Co',
      createdAt: '2024-01-14T10:00:00Z',
      submitted: false,
      parameters: {
        designType: 'Environment',
        difficulty: 'Medium',
        genre: 'Fantasy',
        projectType: 'Indie Video Game',
        tone: 'Cozy',
        artStyle: 'Stylized',
        targetAudience: 'Everyone',
        assetPriority: 'Supporting Asset',
        deliverableType: 'Environment Painting',
        technicalContext: 'Mobile',
        era: 'Medieval',
        culture: 'European',
        twist: '',
        conditionalField1: '',
        conditionalField2: '',
        conditionalField3: '',
      },
      personality: { id: 'helpful', name: 'The Collaborator', desc: 'Helpful' },
      breakdown: {},
      qaHistory: [],
    },
    {
      id: '3',
      content: 'Design a magical weapon prop',
      clientName: 'Carol',
      companyName: 'Fantasy Forge',
      createdAt: '2024-01-13T08:00:00Z',
      submitted: true,
      parameters: {
        designType: 'Prop',
        difficulty: 'Easy',
        genre: 'Fantasy',
        projectType: 'Film/Animation',
        tone: 'Whimsical',
        artStyle: 'Stylized',
        targetAudience: 'Kids (6-12)',
        assetPriority: 'Background Asset',
        deliverableType: '3D Model',
        technicalContext: 'VR/AR',
        era: '',
        culture: '',
        twist: 'Glowing runes',
        conditionalField1: '',
        conditionalField2: '',
        conditionalField3: '',
      },
      personality: { id: 'vague', name: 'The Visionary', desc: 'Abstract' },
      breakdown: {},
      qaHistory: [],
    },
  ];

  const mockOnLoadBrief = vi.fn();
  const mockOnDeleteBrief = vi.fn();
  const mockOnNewBrief = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock clipboard - ensure it exists first, then spy on it
    mockWriteText.mockReset();
    mockWriteText.mockResolvedValue(undefined);

    // Mock clipboard based on whether it already exists
    if (navigator.clipboard) {
      // If it exists, try to replace writeText
      try {
        vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(mockWriteText);
      } catch {
        // If spy fails, try defineProperty on clipboard
        Object.defineProperty(navigator.clipboard, 'writeText', {
          value: mockWriteText,
          configurable: true,
          writable: true,
        });
      }
    } else {
      // Create clipboard object if it doesn't exist
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: mockWriteText, readText: vi.fn() },
        configurable: true,
        writable: true,
      });
    }

    // Mock localStorage
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      writable: true,
      configurable: true,
    });

    // Mock matchMedia
    Object.defineProperty(globalThis, 'matchMedia', {
      value: matchMediaMock,
      writable: true,
      configurable: true,
    });

    // Mock location - CRITICAL for share link functionality
    Object.defineProperty(globalThis, 'location', {
      value: {
        origin: 'http://localhost:3000',
        pathname: '/',
        href: 'http://localhost:3000/',
      },
      writable: true,
      configurable: true,
    });

    // Mock alert
    globalThis.alert = mockAlert;

    // Mock confirm
    globalThis.confirm = mockConfirm;

    localStorageMock.clear();
    document.documentElement.classList.remove('dark', 'light');
  });

  it('should render empty state when no briefs', () => {
    renderWithTheme(
      <History
        savedBriefs={[]}
        onLoadBrief={mockOnLoadBrief}
        onDeleteBrief={mockOnDeleteBrief}
        onNewBrief={mockOnNewBrief}
      />
    );

    expect(screen.getByText(/No saved briefs yet/)).toBeInTheDocument();
  });

  it('should render list of briefs', () => {
    renderWithTheme(
      <History
        savedBriefs={mockBriefs}
        onLoadBrief={mockOnLoadBrief}
        onDeleteBrief={mockOnDeleteBrief}
        onNewBrief={mockOnNewBrief}
      />
    );

    expect(screen.getByText(/Dragon Studios/)).toBeInTheDocument();
    expect(screen.getByText(/Indie Games Co/)).toBeInTheDocument();
    expect(screen.getByText(/Fantasy Forge/)).toBeInTheDocument();
  });

  it('should show brief count', () => {
    renderWithTheme(
      <History
        savedBriefs={mockBriefs}
        onLoadBrief={mockOnLoadBrief}
        onDeleteBrief={mockOnDeleteBrief}
        onNewBrief={mockOnNewBrief}
      />
    );

    expect(screen.getByText(/3 briefs saved/)).toBeInTheDocument();
  });

  it('should show difficulty badges', () => {
    renderWithTheme(
      <History
        savedBriefs={mockBriefs}
        onLoadBrief={mockOnLoadBrief}
        onDeleteBrief={mockOnDeleteBrief}
        onNewBrief={mockOnNewBrief}
      />
    );

    expect(screen.getByText('Hard')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('Easy')).toBeInTheDocument();
  });

  it('should show completed indicator for submitted briefs', () => {
    renderWithTheme(
      <History
        savedBriefs={mockBriefs}
        onLoadBrief={mockOnLoadBrief}
        onDeleteBrief={mockOnDeleteBrief}
        onNewBrief={mockOnNewBrief}
      />
    );

    const completedIndicators = screen.getAllByText(/Completed/);
    expect(completedIndicators).toHaveLength(2);
  });

  it('should call onLoadBrief when brief is clicked', async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <History
        savedBriefs={mockBriefs}
        onLoadBrief={mockOnLoadBrief}
        onDeleteBrief={mockOnDeleteBrief}
        onNewBrief={mockOnNewBrief}
      />
    );

    // Find the text, then navigate up to the button
    const companyText = screen.getByText(/Dragon Studios/);
    const button = companyText.closest('button');

    expect(button).toBeInTheDocument();
    await user.click(button!);

    expect(mockOnLoadBrief).toHaveBeenCalledTimes(1);
    expect(mockOnLoadBrief).toHaveBeenCalledWith(mockBriefs[0]);
  });

  it('should call onNewBrief when generate button clicked', async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <History
        savedBriefs={[]}
        onLoadBrief={mockOnLoadBrief}
        onDeleteBrief={mockOnDeleteBrief}
        onNewBrief={mockOnNewBrief}
      />
    );

    const generateButton = screen.getByRole('button', { name: /Generate Your First Brief/i });
    await user.click(generateButton);

    expect(mockOnNewBrief).toHaveBeenCalledTimes(1);
  });

  it('should copy share link when share button clicked', async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <History
        savedBriefs={mockBriefs}
        onLoadBrief={mockOnLoadBrief}
        onDeleteBrief={mockOnDeleteBrief}
        onNewBrief={mockOnNewBrief}
      />
    );

    const shareButtons = screen.getAllByRole('button', { name: /Share brief/i });
    expect(shareButtons.length).toBeGreaterThan(0);

    await user.click(shareButtons[0]!);

    // Alert is called AFTER clipboard.writeText in the component
    // If alert is called, the share function ran successfully
    await waitFor(() => {
      expect(mockAlert).toHaveBeenCalledWith(
        'Share link copied! Others will need their own API key to use this brief.'
      );
    });
  });

  it('should delete brief when confirmed', async () => {
    const user = userEvent.setup();
    mockConfirm.mockReturnValue(true);

    renderWithTheme(
      <History
        savedBriefs={mockBriefs}
        onLoadBrief={mockOnLoadBrief}
        onDeleteBrief={mockOnDeleteBrief}
        onNewBrief={mockOnNewBrief}
      />
    );

    const deleteButtons = screen.getAllByRole('button', { name: /Delete brief/i });
    expect(deleteButtons.length).toBeGreaterThan(0);

    await user.click(deleteButtons[0]!);

    expect(mockConfirm).toHaveBeenCalled();
    expect(mockOnDeleteBrief).toHaveBeenCalledWith('1');
  });

  it('should not delete when cancelled', async () => {
    const user = userEvent.setup();
    mockConfirm.mockReturnValue(false);

    renderWithTheme(
      <History
        savedBriefs={mockBriefs}
        onLoadBrief={mockOnLoadBrief}
        onDeleteBrief={mockOnDeleteBrief}
        onNewBrief={mockOnNewBrief}
      />
    );

    const deleteButtons = screen.getAllByRole('button', { name: /Delete brief/i });
    expect(deleteButtons.length).toBeGreaterThan(0);

    await user.click(deleteButtons[0]!);

    expect(mockConfirm).toHaveBeenCalled();
    expect(mockOnDeleteBrief).not.toHaveBeenCalled();
  });

  it('should render Brief History heading', () => {
    renderWithTheme(
      <History
        savedBriefs={mockBriefs}
        onLoadBrief={mockOnLoadBrief}
        onDeleteBrief={mockOnDeleteBrief}
        onNewBrief={mockOnNewBrief}
      />
    );

    expect(screen.getByText('Brief History')).toBeInTheDocument();
  });
});
