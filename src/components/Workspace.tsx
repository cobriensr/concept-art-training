import React, { useState } from 'react';
import { BREAKDOWN_CATEGORIES } from '../data';
import { useTheme } from '../hooks/Usetheme';
import type {
  AiComparisonData,
  BreakdownData,
  Brief,
  ChatMessage,
  ResearchSuggestions,
} from '../types';
import { encodeShareData, getInitials } from '../utils/helpers';
import { Button } from './ui';

interface WorkspaceProps {
  brief: Brief | null;
  breakdown: BreakdownData;
  onBreakdownChange: (data: BreakdownData) => void;
  qaMessages: ChatMessage[];
  qaInput: string;
  onQaInputChange: (value: string) => void;
  onQaSubmit: () => void;
  isQaLoading: boolean;
  researchSuggestions: ResearchSuggestions | null;
  onGenerateResearch: () => void;
  aiComparison: AiComparisonData | null;
  hasSubmitted: boolean;
  onSubmit: () => void;
  onNewBrief: () => void;
  isLoading: boolean;
}

type TabId = 'brief' | 'breakdown' | 'qa' | 'research' | 'reveal';

interface TabConfig {
  id: TabId;
  label: string;
  icon: string;
  disabled?: boolean;
}

/**
 * Brief workspace with tabs
 */
export function Workspace({
  brief,
  breakdown,
  onBreakdownChange,
  qaMessages,
  qaInput,
  onQaInputChange,
  onQaSubmit,
  isQaLoading,
  researchSuggestions,
  onGenerateResearch,
  aiComparison,
  hasSubmitted,
  onSubmit,
  onNewBrief,
  isLoading,
}: WorkspaceProps): React.JSX.Element {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>('brief');

  const copyShareLink = (): void => {
    if (!brief) return;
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
    alert('Share link copied!');
  };

  if (!brief) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <p className={isDark ? 'text-slate-400' : 'text-gray-500'}>
          No active brief. Generate or load one to continue.
        </p>
        <Button variant="primary" className="mt-4" onClick={onNewBrief}>
          Generate New Brief
        </Button>
      </div>
    );
  }

  const tabs: TabConfig[] = [
    { id: 'brief', label: 'Brief', icon: '📄' },
    { id: 'breakdown', label: 'Breakdown', icon: '✏️' },
    { id: 'qa', label: 'Ask Client', icon: '💬' },
    { id: 'research', label: 'Research', icon: '🔍' },
    {
      id: 'reveal',
      label: hasSubmitted ? 'Results' : '🔒 Results',
      icon: '',
      disabled: !hasSubmitted,
    },
  ];

  const handleTabClick = (tab: TabConfig): void => {
    if (tab.disabled) return;
    if (tab.id === 'research') onGenerateResearch();
    setActiveTab(tab.id);
  };

  const getTabClass = (tab: TabConfig): string => {
    if (activeTab === tab.id) {
      return isDark
        ? 'bg-slate-700 text-white'
        : 'bg-white text-gray-800 border border-gray-200 border-b-white -mb-px';
    }
    if (tab.disabled) {
      return isDark
        ? 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
        : 'bg-gray-100 text-gray-400 cursor-not-allowed';
    }
    return isDark
      ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
      : 'bg-gray-100 text-gray-600 hover:bg-gray-200';
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
      {/* Workspace Header */}
      <div
        className={`rounded-t-xl p-4 border ${
          isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {brief.parameters.designType} Brief
            </h2>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
              {brief.companyName} • {brief.parameters.difficulty} Difficulty
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="md" onClick={copyShareLink}>
              🔗 Share
            </Button>
            {!hasSubmitted && (
              <Button variant="success" size="md" onClick={onSubmit}>
                ✓ Submit & Compare
              </Button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mt-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab)}
              disabled={tab.disabled}
              className={`px-3 py-1.5 text-sm rounded-t-lg transition-colors ${getTabClass(tab)}`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div
        className={`rounded-b-xl min-h-[500px] border border-t-0 ${
          isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200 shadow-sm'
        }`}
      >
        {activeTab === 'brief' && <BriefTab brief={brief} isDark={isDark} />}
        {activeTab === 'breakdown' && (
          <BreakdownTab breakdown={breakdown} onChange={onBreakdownChange} isDark={isDark} />
        )}
        {activeTab === 'qa' && (
          <QaTab
            brief={brief}
            messages={qaMessages}
            input={qaInput}
            onInputChange={onQaInputChange}
            onSubmit={onQaSubmit}
            isLoading={isQaLoading}
            isDark={isDark}
          />
        )}
        {activeTab === 'research' && (
          <ResearchTab
            suggestions={researchSuggestions}
            onGenerate={onGenerateResearch}
            isLoading={isLoading}
            isDark={isDark}
          />
        )}
        {activeTab === 'reveal' && hasSubmitted && (
          <RevealTab
            brief={brief}
            breakdown={breakdown}
            aiComparison={aiComparison}
            isDark={isDark}
          />
        )}
      </div>
    </div>
  );
}

interface BriefTabProps {
  brief: Brief;
  isDark: boolean;
}

function BriefTab({ brief, isDark }: BriefTabProps): React.JSX.Element {
  return (
    <div className="p-6">
      <div
        className={`flex items-center gap-3 mb-4 pb-4 border-b ${
          isDark ? 'border-slate-700' : 'border-gray-200'
        }`}
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
          {getInitials(brief.clientName)}
        </div>
        <div>
          <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {brief.clientName}
          </p>
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
            {brief.companyName}
          </p>
        </div>
        <span
          className={`ml-auto px-2 py-1 text-xs font-medium rounded-full ${
            brief.parameters.difficulty === 'Easy'
              ? isDark
                ? 'bg-green-900 text-green-300'
                : 'bg-green-100 text-green-700'
              : brief.parameters.difficulty === 'Medium'
                ? isDark
                  ? 'bg-yellow-900 text-yellow-300'
                  : 'bg-yellow-100 text-yellow-700'
                : isDark
                  ? 'bg-red-900 text-red-300'
                  : 'bg-red-100 text-red-700'
          }`}
        >
          {brief.parameters.difficulty}
        </span>
      </div>
      <div
        className={`prose max-w-none whitespace-pre-wrap ${
          isDark ? 'prose-invert text-slate-300' : 'prose-slate text-gray-700'
        }`}
      >
        {brief.content}
      </div>
    </div>
  );
}

interface BreakdownTabProps {
  breakdown: BreakdownData;
  onChange: (data: BreakdownData) => void;
  isDark: boolean;
}

function BreakdownTab({ breakdown, onChange, isDark }: BreakdownTabProps): React.JSX.Element {
  return (
    <div className="p-6">
      <p className={`text-sm mb-4 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
        Break down the brief into categories. What questions do you need answered? What decisions
        must you make?
      </p>
      <div className="grid md:grid-cols-2 gap-4">
        {BREAKDOWN_CATEGORIES.map(cat => (
          <div
            key={cat.id}
            className={`border rounded-lg p-3 ${
              isDark ? 'bg-slate-700/50 border-slate-600' : 'bg-gray-50 border-gray-200'
            }`}
          >
            <label
              className={`block text-sm font-semibold mb-2 ${
                isDark ? 'text-slate-200' : 'text-gray-700'
              }`}
            >
              {cat.icon} {cat.name}
            </label>
            <textarea
              value={breakdown[cat.id] ?? ''}
              onChange={e => onChange({ ...breakdown, [cat.id]: e.target.value })}
              placeholder={`Add your ${cat.name.toLowerCase()} notes...`}
              className={`w-full h-24 px-3 py-2 text-sm border rounded-md resize-none focus:ring-2 focus:ring-indigo-500 ${
                isDark
                  ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400'
                  : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

interface QaTabProps {
  brief: Brief;
  messages: ChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  isDark: boolean;
}

function QaTab({
  brief,
  messages,
  input,
  onInputChange,
  onSubmit,
  isLoading,
  isDark,
}: QaTabProps): React.JSX.Element {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="flex flex-col h-[500px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className={`text-center py-8 ${isDark ? 'text-slate-400' : 'text-gray-400'}`}>
            <p>Ask {brief.clientName} clarifying questions about the brief.</p>
            <p className="text-sm mt-2">
              Personality: {brief.personality.name} - {brief.personality.desc}
            </p>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-lg ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : isDark
                    ? 'bg-slate-700 text-slate-200'
                    : 'bg-gray-100 text-gray-800'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div
              className={`p-3 rounded-lg ${
                isDark ? 'bg-slate-700 text-slate-400' : 'bg-gray-100 text-gray-500'
              }`}
            >
              Typing...
            </div>
          </div>
        )}
      </div>
      <div className={`p-4 border-t ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a clarifying question..."
            className={`flex-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 ${
              isDark
                ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400'
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
            }`}
          />
          <Button variant="primary" onClick={onSubmit} disabled={isLoading || !input.trim()}>
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}

interface ResearchTabProps {
  suggestions: ResearchSuggestions | null;
  onGenerate: () => void;
  isLoading: boolean;
  isDark: boolean;
}

function ResearchTab({
  suggestions,
  onGenerate,
  isLoading,
  isDark,
}: ResearchTabProps): React.JSX.Element {
  if (isLoading) {
    return (
      <div className={`p-6 text-center py-8 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
        Generating research suggestions...
      </div>
    );
  }

  if (!suggestions) {
    return (
      <div className={`p-6 text-center py-8 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
        <p>Click to generate research suggestions</p>
        <Button variant="primary" className="mt-4" onClick={onGenerate}>
          Generate Suggestions
        </Button>
      </div>
    );
  }

  const categories: Array<{ key: keyof ResearchSuggestions; label: string }> = [
    { key: 'historical', label: '📜 Historical/Cultural Research' },
    { key: 'visual', label: '🖼️ Visual References to Find' },
    { key: 'technical', label: '⚙️ Technical/Functional Research' },
    { key: 'inspiration', label: '✨ Media & Artists to Study' },
  ];

  return (
    <div className="p-6">
      <div className="grid md:grid-cols-2 gap-4">
        {categories.map(cat => (
          <div
            key={cat.key}
            className={`p-4 rounded-lg border ${
              isDark ? 'bg-slate-700/50 border-slate-600' : 'bg-gray-50 border-gray-200'
            }`}
          >
            <h3 className={`font-semibold mb-2 ${isDark ? 'text-slate-200' : 'text-gray-800'}`}>
              {cat.label}
            </h3>
            <ul className="space-y-1">
              {(suggestions[cat.key] ?? []).map((item, idx) => (
                <li
                  key={idx}
                  className={`text-sm flex items-start gap-2 ${
                    isDark ? 'text-slate-300' : 'text-gray-700'
                  }`}
                >
                  <span className={isDark ? 'text-slate-500' : 'text-gray-400'}>•</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

interface RevealTabProps {
  brief: Brief;
  breakdown: BreakdownData;
  aiComparison: AiComparisonData | null;
  isDark: boolean;
}

function RevealTab({ brief, breakdown, aiComparison, isDark }: RevealTabProps): React.JSX.Element {
  return (
    <div className="p-6">
      {/* Hidden Parameters Reveal */}
      <div
        className={`mb-6 p-4 rounded-lg border ${
          isDark ? 'bg-indigo-900/30 border-indigo-700' : 'bg-indigo-50 border-indigo-200'
        }`}
      >
        <h3 className={`font-semibold mb-3 ${isDark ? 'text-indigo-300' : 'text-indigo-800'}`}>
          🔓 Hidden Parameters
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          {Object.entries(brief.parameters).map(
            ([key, value]) =>
              value && (
                <div key={key} className={`rounded p-2 ${isDark ? 'bg-slate-700' : 'bg-white'}`}>
                  <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                    {key.replaceAll(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <div className={`font-medium ${isDark ? 'text-slate-200' : 'text-gray-800'}`}>
                    {String(value)}
                  </div>
                </div>
              )
          )}
        </div>
      </div>

      {/* AI Comparison */}
      {aiComparison && (
        <div>
          <h3 className={`font-semibold mb-3 ${isDark ? 'text-slate-200' : 'text-gray-800'}`}>
            🤖 AI Breakdown Comparison
          </h3>
          <p className={`text-sm mb-4 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
            Compare your breakdown with an AI-generated ideal breakdown:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {BREAKDOWN_CATEGORIES.map(cat => (
              <div
                key={cat.id}
                className={`border rounded-lg overflow-hidden ${
                  isDark ? 'border-slate-600' : 'border-gray-200'
                }`}
              >
                <div
                  className={`px-3 py-2 text-sm font-medium ${
                    isDark ? 'bg-slate-700 text-slate-200' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {cat.icon} {cat.name}
                </div>
                <div
                  className={`grid grid-cols-2 divide-x ${isDark ? 'divide-slate-600' : 'divide-gray-200'}`}
                >
                  <div className="p-3">
                    <div className={`text-xs mb-1 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                      Your Breakdown
                    </div>
                    <div
                      className={`text-sm whitespace-pre-wrap ${
                        isDark ? 'text-slate-300' : 'text-gray-700'
                      }`}
                    >
                      {breakdown[cat.id] ?? (
                        <span className={isDark ? 'text-slate-500 italic' : 'text-gray-400 italic'}>
                          Empty
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={`p-3 ${isDark ? 'bg-blue-900/20' : 'bg-blue-50/50'}`}>
                    <div className={`text-xs mb-1 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                      AI Suggestion
                    </div>
                    <ul
                      className={`text-sm space-y-1 ${isDark ? 'text-slate-300' : 'text-gray-700'}`}
                    >
                      {(aiComparison[cat.id] ?? []).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-1">
                          <span className="text-blue-400">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Workspace;
