import React, { useMemo } from 'react';
import { DESIGN_TYPES, DIFFICULTIES } from '../data';
import { useTheme } from '../hooks/Usetheme';
import type { Brief, DesignType, Difficulty } from '../types';
import { formatDate } from '../utils/helpers';
import { Button } from './ui';

interface DashboardProps {
  savedBriefs: Brief[];
  onNewBrief: () => void;
  onLoadBrief: (brief: Brief) => void;
}

interface Stats {
  total: number;
  completed: number;
  byType: Record<DesignType, number>;
  byDifficulty: Record<Difficulty, number>;
}

/**
 * Dashboard view with statistics and recent briefs
 */
export function Dashboard({
  savedBriefs,
  onNewBrief,
  onLoadBrief,
}: DashboardProps): React.JSX.Element {
  const { isDark } = useTheme();

  const stats = useMemo<Stats>(
    () => ({
      total: savedBriefs.length,
      completed: savedBriefs.filter(b => b.submitted).length,
      byType: DESIGN_TYPES.reduce(
        (acc, type) => {
          acc[type] = savedBriefs.filter(b => b.parameters?.designType === type).length;
          return acc;
        },
        {} as Record<DesignType, number>
      ),
      byDifficulty: DIFFICULTIES.reduce(
        (acc, diff) => {
          acc[diff] = savedBriefs.filter(b => b.parameters?.difficulty === diff).length;
          return acc;
        },
        {} as Record<Difficulty, number>
      ),
    }),
    [savedBriefs]
  );

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Welcome Back
        </h2>
        <p className={isDark ? 'text-slate-400' : 'text-gray-600'}>
          Track your progress and continue practicing
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard value={stats.total} label="Total Briefs" isDark={isDark} />
        <StatCard value={stats.completed} label="Completed" color="green" isDark={isDark} />
        <StatCard
          value={stats.byDifficulty.Hard ?? 0}
          label="Hard Mode"
          color="indigo"
          isDark={isDark}
        />
        <StatCard
          value={Object.values(stats.byType).filter(v => v > 0).length}
          label="Design Types Tried"
          color="amber"
          isDark={isDark}
        />
      </div>

      {/* Design Type Coverage */}
      <div
        className={`
        rounded-xl p-6 border mb-8
        ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200 shadow-sm'}
      `}
      >
        <h3 className={`font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Design Type Coverage
        </h3>
        <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
          {DESIGN_TYPES.map(type => {
            const count = stats.byType[type] ?? 0;
            const hasProgress = count > 0;

            return (
              <div
                key={type}
                className={`p-2 rounded-lg text-center text-xs ${
                  hasProgress
                    ? isDark
                      ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/50'
                      : 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                    : isDark
                      ? 'bg-slate-700/50 text-slate-500'
                      : 'bg-gray-100 text-gray-500 border border-gray-200'
                }`}
              >
                <div className="font-medium truncate">{type}</div>
                <div className="text-lg">{count}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Briefs */}
      <div
        className={`
        rounded-xl p-6 border
        ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200 shadow-sm'}
      `}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Recent Briefs
          </h3>
          <Button variant="primary" size="md" onClick={onNewBrief}>
            + New Brief
          </Button>
        </div>
        {savedBriefs.length === 0 ? (
          <p className={`text-center py-8 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
            No briefs yet. Generate your first one!
          </p>
        ) : (
          <div className="space-y-2">
            {savedBriefs.slice(0, 5).map(brief => (
              <BriefListItem
                key={brief.id}
                brief={brief}
                onClick={() => onLoadBrief(brief)}
                isDark={isDark}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface StatCardProps {
  value: number;
  label: string;
  color?: 'white' | 'green' | 'indigo' | 'amber';
  isDark: boolean;
}

function StatCard({ value, label, color = 'white', isDark }: StatCardProps): React.JSX.Element {
  const colorClasses: Record<string, string> = {
    white: isDark ? 'text-white' : 'text-gray-900',
    green: 'text-green-500',
    indigo: 'text-indigo-500',
    amber: 'text-amber-500',
  };

  return (
    <div
      className={`
      rounded-xl p-4 border
      ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200 shadow-sm'}
    `}
    >
      <div className={`text-3xl font-bold ${colorClasses[color]}`}>{value}</div>
      <div className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>{label}</div>
    </div>
  );
}

interface BriefListItemProps {
  brief: Brief;
  onClick: () => void;
  isDark: boolean;
}

function BriefListItem({ brief, onClick, isDark }: BriefListItemProps): React.JSX.Element {
  return (
    <button
      type="button"
      className={`
        flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors w-full text-left
        ${
          isDark
            ? 'bg-slate-700/50 hover:bg-slate-700'
            : 'bg-gray-50 hover:bg-gray-100 border border-gray-200'
        }
      `}
      onClick={onClick}
    >
      <div>
        <div className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
          {brief.parameters?.designType} - {brief.companyName}
        </div>
        <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
          {brief.parameters?.genre} • {brief.parameters?.difficulty}
          {brief.submitted && <span className="text-green-500 ml-2">✓ Completed</span>}
        </div>
      </div>
      <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>
        {formatDate(brief.createdAt)}
      </div>
    </button>
  );
}

export default Dashboard;
