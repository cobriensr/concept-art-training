import React from 'react';
import { useTheme } from '../hooks/Usetheme';
import type { ApiConfig, ViewType } from '../types';
import { getModelDisplayName } from '../utils/helpers';
import { Button } from './ui';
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
                <Button
                  key={item.id}
                  variant={isActive ? 'navActive' : 'nav'}
                  size="md"
                  onClick={() => setCurrentView(item.id)}
                  className={
                    isActive || isDark ? '' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                  }
                >
                  {item.icon} {item.label}
                </Button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="nav"
            size="md"
            onClick={onGlossaryOpen}
            className={isDark ? '' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'}
          >
            📚 Glossary
          </Button>

          {/* Theme Toggle */}
          <ThemeToggle />

          <Button
            variant="nav"
            size="md"
            onClick={onSettingsOpen}
            className={isDark ? '' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'}
          >
            <span className="w-2 h-2 rounded-full bg-green-400"></span>
            {modelDisplay}
          </Button>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
