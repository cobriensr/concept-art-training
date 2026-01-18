import React from 'react';
import { useTheme } from '../hooks/Usetheme';
import type { ApiConfig, ViewType } from '../types';
import { getModelDisplayName } from '../utils/helpers';
import { ThemeToggle } from './ui/ThemeToggle';

interface NavigationProps {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  onGlossaryOpen: () => void;
  onSettingsOpen: () => void;
  apiConfig: ApiConfig | null;
}

interface NavItem {
  id: ViewType;
  label: string;
  icon: string;
}

/**
 * Main navigation bar
 */
export function Navigation({
  currentView,
  setCurrentView,
  onGlossaryOpen,
  onSettingsOpen,
  apiConfig,
}: NavigationProps): React.JSX.Element {
  const { isDark } = useTheme();

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'generator', label: 'New Brief', icon: '✨' },
    { id: 'history', label: 'History', icon: '📋' },
  ];

  const modelDisplay = getModelDisplayName(apiConfig?.model);

  // Nav button styles
  const getNavButtonClass = (isActive: boolean): string => {
    const baseClass =
      'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1';

    if (isActive) {
      return `${baseClass} bg-indigo-600 text-white`;
    }

    // Inactive state - dark text in light mode for better contrast
    return isDark
      ? `${baseClass} text-slate-300 hover:text-white hover:bg-slate-700`
      : `${baseClass} text-gray-800 hover:text-gray-900 hover:bg-gray-100`;
  };

  // Secondary button class (Glossary, Settings)
  const secondaryButtonClass = isDark
    ? 'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 text-slate-300 hover:text-white hover:bg-slate-700'
    : 'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 text-gray-800 hover:text-gray-900 hover:bg-gray-100';

  return (
    <nav
      className={`
      border-b px-4 py-3 transition-colors duration-300
      ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}
    `}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <h1 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            🎨 Concept Art Trainer
          </h1>
          <div className="flex gap-1">
            {navItems.map(item => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentView(item.id)}
                  className={getNavButtonClass(isActive)}
                >
                  {item.icon} {item.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={onGlossaryOpen} className={secondaryButtonClass}>
            📚 Glossary
          </button>

          {/* Theme Toggle */}
          <ThemeToggle />

          <button type="button" onClick={onSettingsOpen} className={secondaryButtonClass}>
            <span className="w-2 h-2 rounded-full bg-green-400"></span>
            {modelDisplay}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
