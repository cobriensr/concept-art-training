import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AiComparisonData, BreakdownData, Brief, ChatMessage } from '../types';
import { Workspace } from './Workspace';

// Mock clipboard and alert
const mockWriteText = vi.fn().mockResolvedValue(undefined);
const mockAlert = vi.fn();

describe('Workspace', () => {
  const mockBrief: Brief = {
    id: '1',
    content: 'Design a heroic warrior character for our fantasy RPG.',
    clientName: 'Jordan Chen',
    companyName: 'Epic Games Studio',
    createdAt: '2024-01-15T12:00:00Z',
    submitted: false,
    parameters: {
      designType: 'Character',
      difficulty: 'Medium',
      genre: 'High Fantasy',
      projectType: 'AAA Video Game',
      tone: 'Epic',
      artStyle: 'Semi-realistic',
      targetAudience: 'Teen (13-17)',
      assetPriority: 'Hero Asset (Primary Focus)',
      deliverableType: '2D Illustration',
      technicalContext: 'Current-Gen Console',
      era: 'Medieval',
      culture: 'Western European',
      twist: '',
      conditionalField1: 'Hero/Protagonist',
      conditionalField2: 'Athletic',
      conditionalField3: 'Young Adult (18-25)',
    },
    personality: { id: 'helpful', name: 'The Collaborator', desc: 'Detailed, organized' },
    breakdown: {},
    qaHistory: [],
  };

  const defaultProps = {
    brief: mockBrief,
    breakdown: {} as BreakdownData,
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

    // Mock clipboard
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: mockWriteText },
      configurable: true,
      writable: true,
    });

    // Mock alert
    globalThis.alert = mockAlert;

    // Mock location
    Object.defineProperty(globalThis, 'location', {
      value: {
        origin: 'http://localhost:3000',
        pathname: '/',
      },
      configurable: true,
      writable: true,
    });
  });

  it('should render brief header', () => {
    render(<Workspace {...defaultProps} />);
    expect(screen.getByText(/Character.*Brief/)).toBeInTheDocument();
    expect(screen.getAllByText(/Epic Games Studio/).length).toBeGreaterThan(0);
  });

  it('should show difficulty in header', () => {
    render(<Workspace {...defaultProps} />);
    expect(screen.getAllByText(/Medium/).length).toBeGreaterThan(0);
  });

  it('should render all tabs', () => {
    render(<Workspace {...defaultProps} />);
    const buttons = screen.getAllByRole('button');
    const buttonTexts = buttons.map(b => b.textContent);
    expect(buttonTexts.some(t => t?.includes('Brief'))).toBe(true);
    expect(buttonTexts.some(t => t?.includes('Breakdown'))).toBe(true);
    expect(buttonTexts.some(t => t?.includes('Ask Client'))).toBe(true);
    expect(buttonTexts.some(t => t?.includes('Research'))).toBe(true);
  });

  it('should show locked Results tab when not submitted', () => {
    render(<Workspace {...defaultProps} hasSubmitted={false} />);
    expect(screen.getByText(/🔒 Results/)).toBeInTheDocument();
  });

  it('should show unlocked Results tab when submitted', () => {
    render(<Workspace {...defaultProps} hasSubmitted={true} />);
    const buttons = screen.getAllByRole('button');
    const resultsButton = buttons.find(b => b.textContent?.includes('Results'));
    expect(resultsButton).not.toBeDisabled();
  });

  it('should render brief content in Brief tab', () => {
    render(<Workspace {...defaultProps} />);
    expect(screen.getByText(/Design a heroic warrior/)).toBeInTheDocument();
  });

  it('should show client name and initials', () => {
    render(<Workspace {...defaultProps} />);
    expect(screen.getByText('Jordan Chen')).toBeInTheDocument();
    expect(screen.getByText('JC')).toBeInTheDocument();
  });

  it('should call onSubmit when submit button clicked', () => {
    const onSubmit = vi.fn();
    render(<Workspace {...defaultProps} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByText(/Submit & Compare/));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('should hide submit button after submission', () => {
    render(<Workspace {...defaultProps} hasSubmitted={true} />);
    expect(screen.queryByText(/Submit & Compare/)).not.toBeInTheDocument();
  });

  it('should switch to Breakdown tab', () => {
    render(<Workspace {...defaultProps} />);
    const buttons = screen.getAllByRole('button');
    const breakdownTab = buttons.find(b => b.textContent?.includes('Breakdown'));
    if (breakdownTab) fireEvent.click(breakdownTab);
    expect(screen.getByText(/Break down the brief/)).toBeInTheDocument();
  });

  it('should render breakdown categories', () => {
    render(<Workspace {...defaultProps} />);
    const buttons = screen.getAllByRole('button');
    const breakdownTab = buttons.find(b => b.textContent?.includes('Breakdown'));
    if (breakdownTab) fireEvent.click(breakdownTab);

    expect(screen.getByText(/Silhouette & Shape Language/)).toBeInTheDocument();
    expect(screen.getByText(/Color & Value/)).toBeInTheDocument();
    expect(screen.getByText(/Materials & Textures/)).toBeInTheDocument();
  });

  it('should call onBreakdownChange when typing in breakdown', () => {
    const onBreakdownChange = vi.fn();
    render(<Workspace {...defaultProps} onBreakdownChange={onBreakdownChange} />);

    const buttons = screen.getAllByRole('button');
    const breakdownTab = buttons.find(b => b.textContent?.includes('Breakdown'));
    if (breakdownTab) fireEvent.click(breakdownTab);

    const textareas = screen.getAllByRole('textbox');
    fireEvent.change(textareas[0]!, { target: { value: 'Test notes' } });

    expect(onBreakdownChange).toHaveBeenCalled();
  });

  it('should show empty state when no brief', () => {
    render(<Workspace {...defaultProps} brief={null} />);
    expect(screen.getByText(/No active brief/)).toBeInTheDocument();
  });

  it('should call onNewBrief from empty state', () => {
    const onNewBrief = vi.fn();
    render(<Workspace {...defaultProps} brief={null} onNewBrief={onNewBrief} />);

    fireEvent.click(screen.getByText('Generate New Brief'));
    expect(onNewBrief).toHaveBeenCalledTimes(1);
  });

  it('should switch to Q&A tab', () => {
    render(<Workspace {...defaultProps} />);
    const buttons = screen.getAllByRole('button');
    const qaTab = buttons.find(b => b.textContent?.includes('Ask Client'));
    if (qaTab) fireEvent.click(qaTab);
    expect(screen.getByText(/Ask.*clarifying questions/)).toBeInTheDocument();
  });

  it('should show personality in Q&A tab', () => {
    render(<Workspace {...defaultProps} />);
    const buttons = screen.getAllByRole('button');
    const qaTab = buttons.find(b => b.textContent?.includes('Ask Client'));
    if (qaTab) fireEvent.click(qaTab);
    expect(screen.getByText(/The Collaborator/)).toBeInTheDocument();
  });

  it('should call onQaSubmit when sending message', () => {
    const onQaSubmit = vi.fn();
    render(<Workspace {...defaultProps} qaInput="Test question" onQaSubmit={onQaSubmit} />);

    const buttons = screen.getAllByRole('button');
    const qaTab = buttons.find(b => b.textContent?.includes('Ask Client'));
    if (qaTab) fireEvent.click(qaTab);
    fireEvent.click(screen.getByText('Send'));

    expect(onQaSubmit).toHaveBeenCalledTimes(1);
  });

  it('should disable send button when input empty', () => {
    render(<Workspace {...defaultProps} qaInput="" />);
    const buttons = screen.getAllByRole('button');
    const qaTab = buttons.find(b => b.textContent?.includes('Ask Client'));
    if (qaTab) fireEvent.click(qaTab);

    expect(screen.getByText('Send')).toBeDisabled();
  });

  it('should show Q&A loading state', () => {
    render(<Workspace {...defaultProps} isQaLoading={true} />);
    const buttons = screen.getAllByRole('button');
    const qaTab = buttons.find(b => b.textContent?.includes('Ask Client'));
    if (qaTab) fireEvent.click(qaTab);

    expect(screen.getByText('Typing...')).toBeInTheDocument();
  });

  it('should render Q&A messages', () => {
    const messages: ChatMessage[] = [
      { role: 'user', content: 'What armor style?' },
      { role: 'assistant', content: 'Think plate armor with ornate details.' },
    ];
    render(<Workspace {...defaultProps} qaMessages={messages} />);
    const buttons = screen.getAllByRole('button');
    const qaTab = buttons.find(b => b.textContent?.includes('Ask Client'));
    if (qaTab) fireEvent.click(qaTab);

    expect(screen.getByText('What armor style?')).toBeInTheDocument();
    expect(screen.getByText(/Think plate armor/)).toBeInTheDocument();
  });

  it('should call onGenerateResearch when Research tab clicked', () => {
    const onGenerateResearch = vi.fn();
    render(<Workspace {...defaultProps} onGenerateResearch={onGenerateResearch} />);

    const buttons = screen.getAllByRole('button');
    const researchTab = buttons.find(b => b.textContent?.includes('Research'));
    if (researchTab) fireEvent.click(researchTab);
    expect(onGenerateResearch).toHaveBeenCalled();
  });

  it('should show research loading state', () => {
    render(<Workspace {...defaultProps} isLoading={true} researchSuggestions={null} />);
    const buttons = screen.getAllByRole('button');
    const researchTab = buttons.find(b => b.textContent?.includes('Research'));
    if (researchTab) fireEvent.click(researchTab);

    expect(screen.getByText(/Generating research suggestions/)).toBeInTheDocument();
  });

  it('should display research suggestions', () => {
    const suggestions = {
      historical: ['Medieval armor types', 'Knight orders'],
      visual: ['Armor reference photos'],
      technical: ['Polygon budget considerations'],
      inspiration: ['Dark Souls character design'],
    };
    render(<Workspace {...defaultProps} researchSuggestions={suggestions} />);
    const buttons = screen.getAllByRole('button');
    const researchTab = buttons.find(b => b.textContent?.includes('Research'));
    if (researchTab) fireEvent.click(researchTab);

    expect(screen.getByText('Medieval armor types')).toBeInTheDocument();
    expect(screen.getByText('Dark Souls character design')).toBeInTheDocument();
  });

  // ==================== NEW TESTS FOR COVERAGE ====================

  it('should copy share link when Share button clicked', async () => {
    render(<Workspace {...defaultProps} />);

    fireEvent.click(screen.getByText('🔗 Share'));

    expect(mockWriteText).toHaveBeenCalled();
    expect(mockAlert).toHaveBeenCalledWith('Share link copied!');
  });

  it('should not copy share link when no brief', () => {
    render(<Workspace {...defaultProps} brief={null} />);

    // Share button shouldn't exist when there's no brief
    expect(screen.queryByText('🔗 Share')).not.toBeInTheDocument();
  });

  it('should submit Q&A on Enter key press', () => {
    const onQaSubmit = vi.fn();
    render(<Workspace {...defaultProps} qaInput="Test question" onQaSubmit={onQaSubmit} />);

    const buttons = screen.getAllByRole('button');
    const qaTab = buttons.find(b => b.textContent?.includes('Ask Client'));
    if (qaTab) fireEvent.click(qaTab);

    const input = screen.getByPlaceholderText('Ask a clarifying question...');
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: false });

    expect(onQaSubmit).toHaveBeenCalledTimes(1);
  });

  it('should not submit Q&A on Shift+Enter', () => {
    const onQaSubmit = vi.fn();
    render(<Workspace {...defaultProps} qaInput="Test question" onQaSubmit={onQaSubmit} />);

    const buttons = screen.getAllByRole('button');
    const qaTab = buttons.find(b => b.textContent?.includes('Ask Client'));
    if (qaTab) fireEvent.click(qaTab);

    const input = screen.getByPlaceholderText('Ask a clarifying question...');
    fireEvent.keyDown(input, { key: 'Enter', shiftKey: true });

    expect(onQaSubmit).not.toHaveBeenCalled();
  });

  it('should show Easy difficulty with green badge', () => {
    const easyBrief = {
      ...mockBrief,
      parameters: { ...mockBrief.parameters, difficulty: 'Easy' as const },
    };
    render(<Workspace {...defaultProps} brief={easyBrief} />);

    const badges = screen.getAllByText('Easy');
    expect(badges.length).toBeGreaterThan(0);
  });

  it('should show Hard difficulty with red badge', () => {
    const hardBrief = {
      ...mockBrief,
      parameters: { ...mockBrief.parameters, difficulty: 'Hard' as const },
    };
    render(<Workspace {...defaultProps} brief={hardBrief} />);

    const badges = screen.getAllByText('Hard');
    expect(badges.length).toBeGreaterThan(0);
  });

  it('should switch to Results tab when submitted', () => {
    render(<Workspace {...defaultProps} hasSubmitted={true} />);

    const buttons = screen.getAllByRole('button');
    const resultsTab = buttons.find(b => b.textContent?.includes('Results'));
    if (resultsTab) fireEvent.click(resultsTab);

    expect(screen.getByText(/Hidden Parameters/)).toBeInTheDocument();
  });

  it('should display hidden parameters in Results tab', () => {
    render(<Workspace {...defaultProps} hasSubmitted={true} />);

    const buttons = screen.getAllByRole('button');
    const resultsTab = buttons.find(b => b.textContent?.includes('Results'));
    if (resultsTab) fireEvent.click(resultsTab);

    expect(screen.getByText('High Fantasy')).toBeInTheDocument();
    expect(screen.getByText('Semi-realistic')).toBeInTheDocument();
  });

  it('should display AI comparison in Results tab', () => {
    const aiComparison: AiComparisonData = {
      silhouette: ['Strong heroic silhouette', 'Broad shoulders'],
      color: ['Royal blues and golds', 'Warm accent colors'],
      materials: ['Polished plate armor', 'Leather straps'],
      context: ['Medieval battlefield setting', 'Noble heritage'],
      function: ['Combat ready pose', 'Weapon prominently displayed'],
      technical: ['Game-ready topology', 'PBR materials'],
    };

    const breakdown: BreakdownData = {
      silhouette: 'My silhouette notes',
      color: '',
      materials: 'Steel and leather',
      context: '',
      function: '',
      technical: '',
    };

    render(
      <Workspace
        {...defaultProps}
        hasSubmitted={true}
        aiComparison={aiComparison}
        breakdown={breakdown}
      />
    );

    const buttons = screen.getAllByRole('button');
    const resultsTab = buttons.find(b => b.textContent?.includes('Results'));
    if (resultsTab) fireEvent.click(resultsTab);

    expect(screen.getByText(/AI Breakdown Comparison/)).toBeInTheDocument();
    expect(screen.getByText('Strong heroic silhouette')).toBeInTheDocument();
    expect(screen.getByText('Royal blues and golds')).toBeInTheDocument();

    expect(screen.getByText('My silhouette notes')).toBeInTheDocument();
    expect(screen.getByText('Steel and leather')).toBeInTheDocument();
  });

  it('should show Empty for missing breakdown in Results tab', () => {
    const aiComparison: AiComparisonData = {
      silhouette: ['Test suggestion'],
      color: [],
      materials: [],
      context: [],
      function: [],
      technical: [],
    };

    render(
      <Workspace {...defaultProps} hasSubmitted={true} aiComparison={aiComparison} breakdown={{}} />
    );

    const buttons = screen.getAllByRole('button');
    const resultsTab = buttons.find(b => b.textContent?.includes('Results'));
    if (resultsTab) fireEvent.click(resultsTab);

    const emptyTexts = screen.getAllByText('Empty');
    expect(emptyTexts.length).toBeGreaterThan(0);
  });

  it('should not allow clicking disabled Results tab', () => {
    render(<Workspace {...defaultProps} hasSubmitted={false} />);

    const buttons = screen.getAllByRole('button');
    const resultsTab = buttons.find(b => b.textContent?.includes('Results'));

    expect(resultsTab).toBeDisabled();
  });

  it('should show generate button when no research suggestions', () => {
    render(<Workspace {...defaultProps} researchSuggestions={null} isLoading={false} />);

    const buttons = screen.getAllByRole('button');
    const researchTab = buttons.find(b => b.textContent?.includes('Research'));
    if (researchTab) fireEvent.click(researchTab);

    expect(screen.getByText('Generate Suggestions')).toBeInTheDocument();
  });

  it('should call onGenerateResearch when Generate Suggestions button clicked', () => {
    const onGenerateResearch = vi.fn();
    render(
      <Workspace
        {...defaultProps}
        researchSuggestions={null}
        isLoading={false}
        onGenerateResearch={onGenerateResearch}
      />
    );

    const buttons = screen.getAllByRole('button');
    const researchTab = buttons.find(b => b.textContent?.includes('Research'));
    if (researchTab) fireEvent.click(researchTab);

    fireEvent.click(screen.getByText('Generate Suggestions'));

    // Called once for tab click, once for button click
    expect(onGenerateResearch).toHaveBeenCalledTimes(2);
  });

  it('should update Q&A input when typing', () => {
    const onQaInputChange = vi.fn();
    render(<Workspace {...defaultProps} onQaInputChange={onQaInputChange} />);

    const buttons = screen.getAllByRole('button');
    const qaTab = buttons.find(b => b.textContent?.includes('Ask Client'));
    if (qaTab) fireEvent.click(qaTab);

    const input = screen.getByPlaceholderText('Ask a clarifying question...');
    fireEvent.change(input, { target: { value: 'New question' } });

    expect(onQaInputChange).toHaveBeenCalledWith('New question');
  });

  it('should not submit on other key presses', () => {
    const onQaSubmit = vi.fn();
    render(<Workspace {...defaultProps} qaInput="Test question" onQaSubmit={onQaSubmit} />);

    const buttons = screen.getAllByRole('button');
    const qaTab = buttons.find(b => b.textContent?.includes('Ask Client'));
    if (qaTab) fireEvent.click(qaTab);

    const input = screen.getByPlaceholderText('Ask a clarifying question...');
    fireEvent.keyDown(input, { key: 'a' });

    expect(onQaSubmit).not.toHaveBeenCalled();
  });
});
