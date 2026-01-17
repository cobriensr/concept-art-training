import React from 'react';
import { useTheme } from '../hooks/Usetheme';
import type { Brief, Difficulty } from '../types';
import { encodeShareData, formatDate } from '../utils/helpers';
import { Button } from './ui';

interface HistoryProps {
  savedBriefs: Brief[];
  onLoadBrief: (brief: Brief) => void;
  onDeleteBrief: (id: string) => void;
  onNewBrief: () => void;
}

/**
 * Brief history view
 */
export function History({
  savedBriefs,
  onLoadBrief,
  onDeleteBrief,
  onNewBrief,
}: HistoryProps): React.JSX.Element {
  const { isDark } = useTheme();

  const copyShareLink = (brief: Brief, e: React.MouseEvent): void => {
    e.stopPropagation();
    const shareData = encodeShareData({
      content: brief.content,
      clientName: brief.clientName,
      companyName: brief.companyName,
      parameters: brief.parameters,
      personality: brief.personality,
    });
    void navigator.clipboard.writeText(
      `${globalThis.location.origin}${globalThis.location.pathname}?brief=${shareData}`
    );
    alert('Share link copied! Others will need their own API key to use this brief.');
  };

  const handleDelete = (id: string, e: React.MouseEvent): void => {
    e.stopPropagation();
    if (globalThis.confirm('Are you sure you want to delete this brief?')) {
      onDeleteBrief(id);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Brief History
        </h2>
        <span className={isDark ? 'text-slate-400' : 'text-gray-500'}>
          {savedBriefs.length} briefs saved
        </span>
      </div>

      {savedBriefs.length === 0 ? (
        <div
          className={`rounded-xl p-8 text-center border ${
            isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200 shadow-sm'
          }`}
        >
          <p className={`mb-4 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
            No saved briefs yet.
          </p>
          <Button variant="primary" onClick={onNewBrief}>
            Generate Your First Brief
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {savedBriefs.map(brief => (
            <HistoryItem
              key={brief.id}
              brief={brief}
              onClick={() => onLoadBrief(brief)}
              onShare={e => copyShareLink(brief, e)}
              onDelete={e => handleDelete(brief.id, e)}
              isDark={isDark}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface HistoryItemProps {
  brief: Brief;
  onClick: () => void;
  onShare: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  isDark: boolean;
}

function HistoryItem({
  brief,
  onClick,
  onShare,
  onDelete,
  isDark,
}: HistoryItemProps): React.JSX.Element {
  const difficultyColors: Record<Difficulty, { dark: string; light: string }> = {
    Easy: {
      dark: 'bg-green-900 text-green-300',
      light: 'bg-green-100 text-green-700',
    },
    Medium: {
      dark: 'bg-yellow-900 text-yellow-300',
      light: 'bg-yellow-100 text-yellow-700',
    },
    Hard: {
      dark: 'bg-red-900 text-red-300',
      light: 'bg-red-100 text-red-700',
    },
  };

  const difficultyClass = isDark
    ? difficultyColors[brief.parameters.difficulty].dark
    : difficultyColors[brief.parameters.difficulty].light;

  return (
    <article
      className={`rounded-lg p-4 border transition-colors ${
        isDark
          ? 'bg-slate-800 border-slate-700 hover:border-slate-600'
          : 'bg-white border-gray-200 hover:border-gray-300 shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="flex-1 cursor-pointer text-left bg-transparent border-none p-0"
          onClick={onClick}
        >
          <div className="flex items-center gap-3">
            <span className={`px-2 py-0.5 text-xs rounded ${difficultyClass}`}>
              {brief.parameters.difficulty}
            </span>
            <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {brief.parameters.designType}
            </span>
            <span className={isDark ? 'text-slate-400' : 'text-gray-400'}>•</span>
            <span className={isDark ? 'text-slate-400' : 'text-gray-500'}>{brief.companyName}</span>
            {brief.submitted && (
              <span className={isDark ? 'text-green-400 text-sm' : 'text-green-600 text-sm'}>
                ✓ Completed
              </span>
            )}
          </div>
          <div className={`text-sm mt-1 ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>
            {brief.parameters.genre} • {brief.parameters.projectType} •{' '}
            {formatDate(brief.createdAt)}
          </div>
        </button>
        <div className="flex gap-2">
          <button
            onClick={onShare}
            className={`p-2 rounded transition-colors ${
              isDark
                ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            }`}
            aria-label="Share brief"
          >
            🔗
          </button>
          <button
            onClick={onDelete}
            className={`p-2 rounded transition-colors ${
              isDark
                ? 'text-slate-400 hover:text-red-400 hover:bg-slate-700'
                : 'text-gray-400 hover:text-red-500 hover:bg-gray-100'
            }`}
            aria-label="Delete brief"
          >
            🗑️
          </button>
        </div>
      </div>
    </article>
  );
}

export default History;
