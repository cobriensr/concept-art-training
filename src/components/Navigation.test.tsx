import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '../contexts/ThemeProvider';
import type { ApiConfig } from '../types';
import { Navigation } from './Navigation';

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

// Mock matchMedia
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

// Helper to render with ThemeProvider
const renderWithTheme = (ui: React.ReactElement) => {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
};

describe('Navigation', () => {
  const mockApiConfig: ApiConfig = {
    provider: 'anthropic',
    model: 'claude-sonnet-4-20250514',
    apiKey: 'test-key',
  };

  const defaultProps = {
    currentView: 'dashboard' as const,
    setCurrentView: vi.fn(),
    onGlossaryOpen: vi.fn(),
    onSettingsOpen: vi.fn(),
    apiConfig: mockApiConfig,
  };

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
    Object.defineProperty(globalThis, 'matchMedia', {
      value: matchMediaMock,
      writable: true,
    });
    localStorageMock.clear();
    document.documentElement.classList.remove('dark', 'light');
    vi.clearAllMocks();
  });

  it('should render the app title', () => {
    renderWithTheme(<Navigation {...defaultProps} />);
    expect(screen.getByText(/Concept Art Trainer/)).toBeInTheDocument();
  });

  it('should render all nav items', () => {
    renderWithTheme(<Navigation {...defaultProps} />);
    expect(screen.getByText(/Dashboard/)).toBeInTheDocument();
    expect(screen.getByText(/New Brief/)).toBeInTheDocument();
    expect(screen.getByText(/History/)).toBeInTheDocument();
  });

  it('should highlight current view', () => {
    renderWithTheme(<Navigation {...defaultProps} currentView="generator" />);
    const newBriefButton = screen.getByText(/New Brief/).closest('button');
    expect(newBriefButton).toHaveClass('bg-indigo-600');
  });

  it('should call setCurrentView when nav item clicked', () => {
    const setCurrentView = vi.fn();
    renderWithTheme(<Navigation {...defaultProps} setCurrentView={setCurrentView} />);

    fireEvent.click(screen.getByText(/New Brief/));
    expect(setCurrentView).toHaveBeenCalledWith('generator');
  });

  it('should call onGlossaryOpen when glossary clicked', () => {
    const onGlossaryOpen = vi.fn();
    renderWithTheme(<Navigation {...defaultProps} onGlossaryOpen={onGlossaryOpen} />);

    fireEvent.click(screen.getByText(/Glossary/));
    expect(onGlossaryOpen).toHaveBeenCalledTimes(1);
  });

  it('should call onSettingsOpen when settings clicked', () => {
    const onSettingsOpen = vi.fn();
    renderWithTheme(<Navigation {...defaultProps} onSettingsOpen={onSettingsOpen} />);

    fireEvent.click(screen.getByText(/claude-sonnet-4-20250514/));
    expect(onSettingsOpen).toHaveBeenCalledTimes(1);
  });

  it('should display model name from config', () => {
    renderWithTheme(<Navigation {...defaultProps} />);
    expect(screen.getByText('claude-sonnet-4-20250514')).toBeInTheDocument();
  });

  it('should handle OpenRouter model format', () => {
    const openRouterConfig: ApiConfig = {
      provider: 'openrouter',
      model: 'anthropic/claude-3-sonnet',
      apiKey: 'test-key',
    };
    renderWithTheme(<Navigation {...defaultProps} apiConfig={openRouterConfig} />);
    expect(screen.getByText('claude-3-sonnet')).toBeInTheDocument();
  });

  it('should show "No model" when config is null', () => {
    renderWithTheme(<Navigation {...defaultProps} apiConfig={null} />);
    expect(screen.getByText('No model')).toBeInTheDocument();
  });

  it('should show connection indicator', () => {
    renderWithTheme(<Navigation {...defaultProps} />);
    const indicator = document.querySelector('.bg-green-400');
    expect(indicator).toBeInTheDocument();
  });

  it('should navigate to dashboard', () => {
    const setCurrentView = vi.fn();
    renderWithTheme(
      <Navigation {...defaultProps} setCurrentView={setCurrentView} currentView="generator" />
    );

    fireEvent.click(screen.getByText(/Dashboard/));
    expect(setCurrentView).toHaveBeenCalledWith('dashboard');
  });

  it('should navigate to history', () => {
    const setCurrentView = vi.fn();
    renderWithTheme(<Navigation {...defaultProps} setCurrentView={setCurrentView} />);

    fireEvent.click(screen.getByText(/History/));
    expect(setCurrentView).toHaveBeenCalledWith('history');
  });

  it('should render theme toggle', () => {
    renderWithTheme(<Navigation {...defaultProps} />);
    const themeToggle = screen.getByRole('switch');
    expect(themeToggle).toBeInTheDocument();
  });

  it('should have accessible theme toggle', () => {
    renderWithTheme(<Navigation {...defaultProps} />);
    const themeToggle = screen.getByRole('switch');
    expect(themeToggle).toHaveAttribute('aria-label');
  });

  it('should toggle theme when theme toggle clicked', () => {
    renderWithTheme(<Navigation {...defaultProps} />);
    const themeToggle = screen.getByRole('switch');

    // Initial state is dark
    expect(themeToggle).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(themeToggle);

    // After click should be light
    expect(themeToggle).toHaveAttribute('aria-checked', 'false');
  });
});
