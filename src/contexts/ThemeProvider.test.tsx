import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTheme } from '../hooks/Usetheme';
import { ThemeProvider } from './ThemeProvider';

// Mock localStorage
const createLocalStorageMock = () => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
};

// Reusable matchMedia mock factory
const createMatchMediaMock = (prefersLight: boolean) =>
  vi.fn(() => ({
    matches: prefersLight,
    media: '',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));

// Shared test components to avoid S4144 (duplicate implementations)
const ThemeDisplay = (): React.JSX.Element => {
  const { theme } = useTheme();
  return <div data-testid="theme">{theme}</div>;
};

const ThemeWithToggle = (): React.JSX.Element => {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <button onClick={toggleTheme}>Toggle</button>
    </div>
  );
};

const ToggleOnly = (): React.JSX.Element => {
  const { toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>Toggle</button>;
};

const IsDarkDisplay = (): React.JSX.Element => {
  const { isDark } = useTheme();
  return <div data-testid="isDark">{isDark.toString()}</div>;
};

const ThemeConsumer = (): React.JSX.Element => {
  useTheme();
  return <div>Test</div>;
};

describe('ThemeProvider', () => {
  let localStorageMock: ReturnType<typeof createLocalStorageMock>;

  beforeEach(() => {
    localStorageMock = createLocalStorageMock();
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
    document.documentElement.classList.remove('dark', 'light');
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should default to dark theme when system prefers dark', () => {
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(false),
      writable: true,
    });

    render(
      <ThemeProvider>
        <ThemeDisplay />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('should default to light theme when system prefers light', () => {
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(true),
      writable: true,
    });

    render(
      <ThemeProvider>
        <ThemeDisplay />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
  });

  it('should use stored light theme preference over system', () => {
    localStorageMock.getItem.mockReturnValue('light');
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(false),
      writable: true,
    });

    render(
      <ThemeProvider>
        <ThemeDisplay />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
  });

  it('should use stored dark theme preference over system', () => {
    localStorageMock.getItem.mockReturnValue('dark');
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(true),
      writable: true,
    });

    render(
      <ThemeProvider>
        <ThemeDisplay />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('should ignore invalid stored theme value', () => {
    localStorageMock.getItem.mockReturnValue('invalid-theme');
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(false),
      writable: true,
    });

    render(
      <ThemeProvider>
        <ThemeDisplay />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('should handle missing matchMedia gracefully', () => {
    Object.defineProperty(globalThis, 'matchMedia', {
      value: undefined,
      writable: true,
    });

    render(
      <ThemeProvider>
        <ThemeDisplay />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('should toggle theme from dark to light', async () => {
    const user = userEvent.setup();
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(false),
      writable: true,
    });

    render(
      <ThemeProvider>
        <ThemeWithToggle />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    await user.click(screen.getByText('Toggle'));
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
  });

  it('should toggle theme from light to dark', async () => {
    const user = userEvent.setup();
    localStorageMock.getItem.mockReturnValue('light');
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(false),
      writable: true,
    });

    render(
      <ThemeProvider>
        <ThemeWithToggle />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    await user.click(screen.getByText('Toggle'));
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('should persist theme to localStorage on change', async () => {
    const user = userEvent.setup();
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(false),
      writable: true,
    });

    render(
      <ThemeProvider>
        <ToggleOnly />
      </ThemeProvider>
    );

    await user.click(screen.getByText('Toggle'));
    expect(localStorageMock.setItem).toHaveBeenCalledWith('concept-trainer-theme', 'light');
  });

  it('should update document classList for dark theme', () => {
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(false),
      writable: true,
    });

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('light')).toBe(false);
  });

  it('should update document classList for light theme', () => {
    localStorageMock.getItem.mockReturnValue('light');
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(false),
      writable: true,
    });

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('should provide isDark boolean correctly', () => {
    Object.defineProperty(globalThis, 'matchMedia', {
      value: createMatchMediaMock(false),
      writable: true,
    });

    render(
      <ThemeProvider>
        <IsDarkDisplay />
      </ThemeProvider>
    );

    expect(screen.getByTestId('isDark')).toHaveTextContent('true');
  });
});
