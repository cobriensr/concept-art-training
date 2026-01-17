import { useContext } from 'react';
import type { ThemeContextType } from '../contexts/ThemeContext';
import { ThemeContext } from '../contexts/ThemeContext';

/**
 * Hook to access theme context
 */
export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export default useTheme;
