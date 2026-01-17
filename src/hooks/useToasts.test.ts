import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useToasts } from './useToasts';

describe('useToasts', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should initialize with empty toasts array', () => {
    const { result } = renderHook(() => useToasts());

    expect(result.current.toasts).toEqual([]);
  });

  it('should add a toast', () => {
    const { result } = renderHook(() => useToasts());

    act(() => {
      result.current.addToast('success', 'Test message');
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]?.type).toBe('success');
    expect(result.current.toasts[0]?.message).toBe('Test message');
  });

  it('should add toast with custom duration', () => {
    const { result } = renderHook(() => useToasts());

    act(() => {
      result.current.addToast('info', 'Custom duration toast', 5000);
    });

    expect(result.current.toasts[0]?.duration).toBe(5000);
  });

  it('should generate unique ids for each toast', () => {
    const { result } = renderHook(() => useToasts());

    act(() => {
      result.current.addToast('success', 'First');
      result.current.addToast('success', 'Second');
      result.current.addToast('success', 'Third');
    });

    const ids = result.current.toasts.map(t => t.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(3);
  });

  it('should remove a toast by id', () => {
    const { result } = renderHook(() => useToasts());

    act(() => {
      result.current.addToast('success', 'To be removed');
    });

    const toastId = result.current.toasts[0]?.id;
    expect(toastId).toBeDefined();

    act(() => {
      result.current.removeToast(toastId!);
    });

    expect(result.current.toasts).toHaveLength(0);
  });

  it('should only remove the specified toast', () => {
    const { result } = renderHook(() => useToasts());

    act(() => {
      result.current.addToast('success', 'First');
      result.current.addToast('error', 'Second');
      result.current.addToast('info', 'Third');
    });

    const secondToastId = result.current.toasts[1]?.id;

    act(() => {
      result.current.removeToast(secondToastId!);
    });

    expect(result.current.toasts).toHaveLength(2);
    expect(result.current.toasts.find(t => t.message === 'First')).toBeDefined();
    expect(result.current.toasts.find(t => t.message === 'Second')).toBeUndefined();
    expect(result.current.toasts.find(t => t.message === 'Third')).toBeDefined();
  });

  it('should add different toast types', () => {
    const { result } = renderHook(() => useToasts());

    act(() => {
      result.current.addToast('success', 'Success message');
      result.current.addToast('error', 'Error message');
      result.current.addToast('info', 'Info message');
      result.current.addToast('warning', 'Warning message');
    });

    expect(result.current.toasts).toHaveLength(4);
    expect(result.current.toasts.map(t => t.type)).toEqual(['success', 'error', 'info', 'warning']);
  });

  it('should handle removing non-existent toast gracefully', () => {
    const { result } = renderHook(() => useToasts());

    act(() => {
      result.current.addToast('success', 'Existing toast');
    });

    act(() => {
      result.current.removeToast('non-existent-id');
    });

    expect(result.current.toasts).toHaveLength(1);
  });

  it('should generate toast id with correct format', () => {
    const { result } = renderHook(() => useToasts());

    act(() => {
      result.current.addToast('success', 'Test');
    });

    const toastId = result.current.toasts[0]?.id;
    expect(toastId).toMatch(/^toast-\d+-[a-z0-9]+$/);
  });

  it('should have stable function references', () => {
    const { result, rerender } = renderHook(() => useToasts());

    const initialAddToast = result.current.addToast;
    const initialRemoveToast = result.current.removeToast;

    rerender();

    expect(result.current.addToast).toBe(initialAddToast);
    expect(result.current.removeToast).toBe(initialRemoveToast);
  });
});
