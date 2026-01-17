/**
 * Generate a random ID string
 */
export const generateId = (): string => Math.random().toString(36).substring(2, 11);

/**
 * Pick a random item from an array
 */
export const randomFrom = <T>(arr: readonly T[]): T => {
  const index = Math.floor(Math.random() * arr.length);
  return arr[index] as T;
};

/**
 * Debounce a function call
 */
export const debounce = <T extends (...args: Parameters<T>) => void>(
  fn: T,
  ms: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), ms);
  };
};

/**
 * Encode data for URL sharing
 */
export const encodeShareData = <T>(data: T): string => {
  return btoa(encodeURIComponent(JSON.stringify(data)));
};

/**
 * Decode shared data from URL
 */
export const decodeShareData = <T>(encoded: string): T | null => {
  try {
    return JSON.parse(decodeURIComponent(atob(encoded))) as T;
  } catch (e) {
    console.error('Failed to decode share data:', e);
    return null;
  }
};

/**
 * Format a date for display
 */
export const formatDate = (isoString: string): string => {
  return new Date(isoString).toLocaleDateString();
};

/**
 * Truncate text with ellipsis
 */
export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
};

/**
 * Get initials from a name
 */
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('');
};

/**
 * Clean model display name (handle OpenRouter's provider/model format)
 */
export const getModelDisplayName = (modelId: string | null | undefined): string => {
  if (!modelId) return 'No model';
  return modelId.split('/').pop() ?? modelId;
};
