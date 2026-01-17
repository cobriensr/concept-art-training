import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '../../contexts/ThemeProvider';
import { ThemeToggle } from './ThemeToggle';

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

const renderWithTheme = (component: React.ReactNode) => {
  return render(<ThemeProvider>{component}</ThemeProvider>);
};

describe('ThemeToggle', () => {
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
  });

  it('should render the toggle button', () => {
    renderWithTheme(<ThemeToggle />);

    const toggle = screen.getByRole('switch');
    expect(toggle).toBeInTheDocument();
  });

  it('should have correct aria-label for dark mode', () => {
    renderWithTheme(<ThemeToggle />);

    const toggle = screen.getByRole('switch');
    expect(toggle).toHaveAttribute('aria-label', 'Switch to light mode');
  });

  it('should have correct aria-checked for dark mode', () => {
    renderWithTheme(<ThemeToggle />);

    const toggle = screen.getByRole('switch');
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });

  it('should toggle to light mode when clicked', async () => {
    const user = userEvent.setup();
    renderWithTheme(<ThemeToggle />);

    const toggle = screen.getByRole('switch');

    // Initial state is dark
    expect(toggle).toHaveAttribute('aria-checked', 'true');

    await user.click(toggle);

    // After click, should be light
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(toggle).toHaveAttribute('aria-label', 'Switch to dark mode');
  });

  it('should toggle back to dark mode when clicked twice', async () => {
    const user = userEvent.setup();
    renderWithTheme(<ThemeToggle />);

    const toggle = screen.getByRole('switch');

    await user.click(toggle); // dark -> light
    await user.click(toggle); // light -> dark

    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });

  it('should be keyboard accessible', async () => {
    const user = userEvent.setup();
    renderWithTheme(<ThemeToggle />);

    const toggle = screen.getByRole('switch');

    // Focus and press Enter
    toggle.focus();
    expect(document.activeElement).toBe(toggle);

    await user.keyboard('{Enter}');

    expect(toggle).toHaveAttribute('aria-checked', 'false');
  });

  it('should be keyboard accessible with Space', async () => {
    const user = userEvent.setup();
    renderWithTheme(<ThemeToggle />);

    const toggle = screen.getByRole('switch');

    toggle.focus();
    await user.keyboard(' ');

    expect(toggle).toHaveAttribute('aria-checked', 'false');
  });

  it('should have title attribute', () => {
    renderWithTheme(<ThemeToggle />);

    const toggle = screen.getByRole('switch');
    expect(toggle).toHaveAttribute('title');
    expect(toggle.getAttribute('title')).toContain('dark');
  });

  it('should render SVG icons', () => {
    const { container } = renderWithTheme(<ThemeToggle />);

    const svgs = container.querySelectorAll('svg');
    expect(svgs.length).toBeGreaterThan(0);
  });
});
