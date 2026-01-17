import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  generateId,
  randomFrom,
  debounce,
  encodeShareData,
  decodeShareData,
  formatDate,
  truncate,
  getInitials,
  getModelDisplayName,
} from './helpers';

describe('generateId', () => {
  it('should generate a string', () => {
    const id = generateId();
    expect(typeof id).toBe('string');
  });

  it('should generate unique ids', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });

  it('should generate ids of expected length', () => {
    const id = generateId();
    expect(id.length).toBe(9);
  });
});

describe('randomFrom', () => {
  it('should return an item from the array', () => {
    const arr = ['a', 'b', 'c'] as const;
    const result = randomFrom(arr);
    expect(arr).toContain(result);
  });

  it('should work with single item arrays', () => {
    const arr = ['only'] as const;
    expect(randomFrom(arr)).toBe('only');
  });

  it('should maintain type safety', () => {
    const numbers = [1, 2, 3] as const;
    const result: 1 | 2 | 3 = randomFrom(numbers);
    expect(typeof result).toBe('number');
  });
});

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should delay function execution', () => {
    const fn = vi.fn();
    const debouncedFn = debounce(fn, 100);

    debouncedFn();
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(50);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(50);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should cancel previous calls when called again', () => {
    const fn = vi.fn();
    const debouncedFn = debounce(fn, 100);

    debouncedFn();
    vi.advanceTimersByTime(50);
    debouncedFn(); // Reset the timer
    vi.advanceTimersByTime(50);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(50);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('should pass arguments to the function', () => {
    const fn = vi.fn();
    const debouncedFn = debounce(fn, 100);

    debouncedFn('arg1', 'arg2');
    vi.advanceTimersByTime(100);

    expect(fn).toHaveBeenCalledWith('arg1', 'arg2');
  });

  it('should use the latest arguments when called multiple times', () => {
    const fn = vi.fn();
    const debouncedFn = debounce(fn, 100);

    debouncedFn('first');
    debouncedFn('second');
    debouncedFn('third');
    vi.advanceTimersByTime(100);

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('third');
  });

  it('should work with different delay values', () => {
    const fn = vi.fn();
    const debouncedFn = debounce(fn, 500);

    debouncedFn();
    vi.advanceTimersByTime(499);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe('encodeShareData / decodeShareData', () => {
  it('should encode and decode data correctly', () => {
    const data = { name: 'Test', value: 123 };
    const encoded = encodeShareData(data);
    const decoded = decodeShareData<typeof data>(encoded);
    expect(decoded).toEqual(data);
  });

  it('should handle special characters', () => {
    const data = { text: 'Hello "World" & <Friends>' };
    const encoded = encodeShareData(data);
    const decoded = decodeShareData<typeof data>(encoded);
    expect(decoded).toEqual(data);
  });

  it('should handle unicode characters', () => {
    const data = { text: '日本語 한국어 🎨' };
    const encoded = encodeShareData(data);
    const decoded = decodeShareData<typeof data>(encoded);
    expect(decoded).toEqual(data);
  });

  it('should return null for invalid encoded data', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(decodeShareData('invalid-base64!')).toBeNull();
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('should return null for invalid JSON', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    // Valid base64 but not valid JSON
    const invalidJson = btoa('not json');
    expect(decodeShareData(invalidJson)).toBeNull();
    consoleSpy.mockRestore();
  });

  it('should handle empty objects', () => {
    const data = {};
    const encoded = encodeShareData(data);
    const decoded = decodeShareData(encoded);
    expect(decoded).toEqual({});
  });

  it('should handle arrays', () => {
    const data = [1, 2, 3, 'test'];
    const encoded = encodeShareData(data);
    const decoded = decodeShareData(encoded);
    expect(decoded).toEqual(data);
  });

  it('should handle nested objects', () => {
    const data = {
      user: { name: 'Test', settings: { theme: 'dark' } },
      items: [1, 2, 3],
    };
    const encoded = encodeShareData(data);
    const decoded = decodeShareData(encoded);
    expect(decoded).toEqual(data);
  });
});

describe('formatDate', () => {
  it('should format ISO date string', () => {
    const date = '2024-01-15T12:00:00Z';
    const formatted = formatDate(date);
    expect(typeof formatted).toBe('string');
    expect(formatted).toContain('2024');
  });

  it('should handle different date formats', () => {
    const date = '2024-12-25T00:00:00Z';
    const formatted = formatDate(date);
    expect(formatted).toContain('2024');
  });
});

describe('truncate', () => {
  it('should not truncate short text', () => {
    expect(truncate('Hello', 10)).toBe('Hello');
  });

  it('should truncate long text with ellipsis', () => {
    expect(truncate('Hello World', 8)).toBe('Hello...');
  });

  it('should handle exact length', () => {
    expect(truncate('Hello', 5)).toBe('Hello');
  });

  it('should handle empty string', () => {
    expect(truncate('', 10)).toBe('');
  });

  it('should handle maxLength of 3', () => {
    expect(truncate('Hello', 3)).toBe('...');
  });
});

describe('getInitials', () => {
  it('should get initials from full name', () => {
    expect(getInitials('John Doe')).toBe('JD');
  });

  it('should handle single name', () => {
    expect(getInitials('John')).toBe('J');
  });

  it('should handle multiple names', () => {
    expect(getInitials('John Michael Doe')).toBe('JMD');
  });
});

describe('getModelDisplayName', () => {
  it('should return model ID for simple models', () => {
    expect(getModelDisplayName('gpt-4o')).toBe('gpt-4o');
  });

  it('should extract model name from OpenRouter format', () => {
    expect(getModelDisplayName('anthropic/claude-3-sonnet')).toBe('claude-3-sonnet');
  });

  it('should handle null/undefined', () => {
    expect(getModelDisplayName(null)).toBe('No model');
    expect(getModelDisplayName(undefined)).toBe('No model');
    expect(getModelDisplayName('')).toBe('No model');
  });

  it('should handle deeply nested paths', () => {
    expect(getModelDisplayName('org/provider/model-name')).toBe('model-name');
  });
});
