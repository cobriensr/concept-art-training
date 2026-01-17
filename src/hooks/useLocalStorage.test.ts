import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

// Create a fresh localStorage mock for each test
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
    get length() {
      return Object.keys(store).length;
    },
    key: vi.fn((i: number) => Object.keys(store)[i] ?? null),
    // Direct access for tests
    _getStore: () => store,
    _setStore: (key: string, value: string) => {
      store[key] = value;
    },
  };
};

describe('useLocalStorage', () => {
  let localStorageMock: ReturnType<typeof createLocalStorageMock>;

  beforeEach(() => {
    localStorageMock = createLocalStorageMock();
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      writable: true,
      configurable: true,
    });
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should return initial value when localStorage is empty', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default'));

    expect(result.current[0]).toBe('default');
  });

  it('should return stored value from localStorage', () => {
    // Pre-populate localStorage before rendering hook
    localStorageMock._setStore('test-key', JSON.stringify('stored-value'));
    localStorageMock.getItem.mockImplementation((key: string) => {
      const store = localStorageMock._getStore();
      return store[key] ?? null;
    });

    const { result } = renderHook(() => useLocalStorage('test-key', 'default'));

    expect(result.current[0]).toBe('stored-value');
  });

  it('should update localStorage when setValue is called', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default'));

    act(() => {
      result.current[1]('new-value');
    });

    expect(result.current[0]).toBe('new-value');
    // Check that setItem was called with the correct arguments
    expect(localStorageMock.setItem).toHaveBeenCalledWith('test-key', JSON.stringify('new-value'));
  });

  it('should handle objects as values', () => {
    const initialValue = { name: 'test', count: 0 };
    const { result } = renderHook(() => useLocalStorage('test-object', initialValue));

    expect(result.current[0]).toEqual(initialValue);

    act(() => {
      result.current[1]({ name: 'updated', count: 5 });
    });

    expect(result.current[0]).toEqual({ name: 'updated', count: 5 });
  });

  it('should handle arrays as values', () => {
    const initialValue = ['a', 'b', 'c'];
    const { result } = renderHook(() => useLocalStorage('test-array', initialValue));

    expect(result.current[0]).toEqual(initialValue);

    act(() => {
      result.current[1](['x', 'y', 'z']);
    });

    expect(result.current[0]).toEqual(['x', 'y', 'z']);
  });

  it('should handle function updater', () => {
    const { result } = renderHook(() => useLocalStorage('test-counter', 0));

    act(() => {
      result.current[1]((prev: number) => prev + 1);
    });

    expect(result.current[0]).toBe(1);

    act(() => {
      result.current[1]((prev: number) => prev + 10);
    });

    expect(result.current[0]).toBe(11);
  });

  it('should return default value when localStorage has invalid JSON', () => {
    // Set invalid JSON directly
    localStorageMock._setStore('test-invalid', 'not-valid-json{');
    localStorageMock.getItem.mockImplementation((key: string) => {
      const store = localStorageMock._getStore();
      return store[key] ?? null;
    });

    const { result } = renderHook(() => useLocalStorage('test-invalid', 'default'));

    // Should return default value when parsing fails
    expect(result.current[0]).toBe('default');
  });

  it('should handle localStorage.getItem throwing an error', () => {
    localStorageMock.getItem.mockImplementation(() => {
      throw new Error('Storage access denied');
    });

    const { result } = renderHook(() => useLocalStorage('test-error', 'fallback'));

    // Should return initial value when localStorage throws
    expect(result.current[0]).toBe('fallback');
  });

  it('should handle localStorage.setItem throwing an error', () => {
    const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    localStorageMock.setItem.mockImplementation(() => {
      throw new Error('Storage quota exceeded');
    });

    const { result } = renderHook(() => useLocalStorage('test-set-error', 'initial'));

    // State should still update even if localStorage fails
    act(() => {
      result.current[1]('new-value');
    });

    // The state should be updated in memory
    expect(result.current[0]).toBe('new-value');

    consoleWarn.mockRestore();
    consoleError.mockRestore();
  });

  it('should use different keys independently', () => {
    const { result: result1 } = renderHook(() => useLocalStorage('key1', 'value1'));
    const { result: result2 } = renderHook(() => useLocalStorage('key2', 'value2'));

    expect(result1.current[0]).toBe('value1');
    expect(result2.current[0]).toBe('value2');

    act(() => {
      result1.current[1]('updated1');
    });

    expect(result1.current[0]).toBe('updated1');
    expect(result2.current[0]).toBe('value2');
  });

  it('should handle null values', () => {
    const { result } = renderHook(() => useLocalStorage<string | null>('test-null', null));

    expect(result.current[0]).toBeNull();

    act(() => {
      result.current[1]('not-null');
    });

    expect(result.current[0]).toBe('not-null');

    act(() => {
      result.current[1](null);
    });

    expect(result.current[0]).toBeNull();
  });

  it('should handle boolean values', () => {
    const { result } = renderHook(() => useLocalStorage('test-bool', false));

    expect(result.current[0]).toBe(false);

    act(() => {
      result.current[1](true);
    });

    expect(result.current[0]).toBe(true);
  });

  it('should persist value across re-renders', () => {
    const { result, rerender } = renderHook(() => useLocalStorage('test-persist', 'initial'));

    act(() => {
      result.current[1]('updated');
    });

    rerender();

    expect(result.current[0]).toBe('updated');
  });

  // NOTE: SSR tests (lines 13-14, 28-29) cannot be tested in JSDOM environment
  // because React DOM itself requires window to be defined. Those are defensive
  // guards for server-side rendering and are acceptable as uncovered.

  describe('undefined value handling', () => {
    it('should remove item from localStorage when value is set to undefined', () => {
      const { result } = renderHook(() =>
        useLocalStorage<string | undefined>('test-undefined', 'initial')
      );

      expect(result.current[0]).toBe('initial');

      act(() => {
        result.current[1](undefined);
      });

      expect(result.current[0]).toBeUndefined();
      // Should call removeItem when value is undefined
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('test-undefined');
    });

    it('should handle setting value to undefined via function updater', () => {
      const { result } = renderHook(() =>
        useLocalStorage<string | undefined>('test-undefined-fn', 'initial')
      );

      act(() => {
        result.current[1](() => undefined);
      });

      expect(result.current[0]).toBeUndefined();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('test-undefined-fn');
    });

    it('should toggle between undefined and defined values', () => {
      const { result } = renderHook(() =>
        useLocalStorage<string | undefined>('test-toggle-undefined', undefined)
      );

      expect(result.current[0]).toBeUndefined();

      act(() => {
        result.current[1]('now-defined');
      });

      expect(result.current[0]).toBe('now-defined');
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'test-toggle-undefined',
        JSON.stringify('now-defined')
      );

      act(() => {
        result.current[1](undefined);
      });

      expect(result.current[0]).toBeUndefined();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('test-toggle-undefined');
    });
  });

  describe('edge cases', () => {
    it('should handle empty string values', () => {
      const { result } = renderHook(() => useLocalStorage('test-empty', ''));

      expect(result.current[0]).toBe('');

      act(() => {
        result.current[1]('not-empty');
      });

      expect(result.current[0]).toBe('not-empty');

      act(() => {
        result.current[1]('');
      });

      expect(result.current[0]).toBe('');
    });

    it('should handle zero as a value', () => {
      const { result } = renderHook(() => useLocalStorage('test-zero', 0));

      expect(result.current[0]).toBe(0);

      act(() => {
        result.current[1](42);
      });

      expect(result.current[0]).toBe(42);

      act(() => {
        result.current[1](0);
      });

      expect(result.current[0]).toBe(0);
    });

    it('should handle deeply nested objects', () => {
      const initialValue = {
        level1: {
          level2: {
            level3: {
              value: 'deep',
            },
          },
        },
      };

      const { result } = renderHook(() => useLocalStorage('test-deep', initialValue));

      expect(result.current[0]).toEqual(initialValue);

      const newValue = {
        level1: {
          level2: {
            level3: {
              value: 'updated-deep',
            },
          },
        },
      };

      act(() => {
        result.current[1](newValue);
      });

      expect(result.current[0]).toEqual(newValue);
    });
  });
});
