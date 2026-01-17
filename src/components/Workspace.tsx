import React, { useState } from 'react';
import { Button } from './ui';
import { BREAKDOWN_CATEGORIES } from '../data';
import { getInitials, encodeShareData } from '../utils/helpers';
import type {
  Brief,
  BreakdownData,
  AiComparisonData,
  ResearchSuggestions,
  ChatMessage,
} from '../types';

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
        <p className="text-slate-400">No active brief. Generate or load one to continue.</p>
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

  return (
    <div className="max-w-6xl mx-auto p-4">
      {/* Workspace Header */}
      <div className="bg-slate-800 rounded-t-xl p-4 border-b border-slate-700">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">{brief.parameters.designType} Brief</h2>
            <p className="text-sm text-slate-400">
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
              className={`px-3 py-1.5 text-sm rounded-t-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-gray-800'
                  : tab.disabled
                    ? 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-b-xl shadow-xl min-h-[500px]">
        {activeTab === 'brief' && <BriefTab brief={brief} />}
        {activeTab === 'breakdown' && (
          <BreakdownTab breakdown={breakdown} onChange={onBreakdownChange} />
        )}
        {activeTab === 'qa' && (
          <QaTab
            brief={brief}
            messages={qaMessages}
            input={qaInput}
            onInputChange={onQaInputChange}
            onSubmit={onQaSubmit}
            isLoading={isQaLoading}
          />
        )}
        {activeTab === 'research' && (
          <ResearchTab
            suggestions={researchSuggestions}
            onGenerate={onGenerateResearch}
            isLoading={isLoading}
          />
        )}
        {activeTab === 'reveal' && hasSubmitted && (
          <RevealTab brief={brief} breakdown={breakdown} aiComparison={aiComparison} />
        )}
      </div>
    </div>
  );
}

interface BriefTabProps {
  brief: Brief;
}

function BriefTab({ brief }: BriefTabProps): React.JSX.Element {
  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-4 pb-4 border-b">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
          {getInitials(brief.clientName)}
        </div>
        <div>
          <p className="font-medium text-gray-900">{brief.clientName}</p>
          <p className="text-sm text-gray-500">{brief.companyName}</p>
        </div>
        <span
          className={`ml-auto px-2 py-1 text-xs font-medium rounded-full ${
            brief.parameters.difficulty === 'Easy'
              ? 'bg-green-100 text-green-700'
              : brief.parameters.difficulty === 'Medium'
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-red-100 text-red-700'
          }`}
        >
          {brief.parameters.difficulty}
        </span>
      </div>
      <div className="prose prose-slate max-w-none whitespace-pre-wrap">{brief.content}</div>
    </div>
  );
}

interface BreakdownTabProps {
  breakdown: BreakdownData;
  onChange: (data: BreakdownData) => void;
}

function BreakdownTab({ breakdown, onChange }: BreakdownTabProps): React.JSX.Element {
  return (
    <div className="p-6">
      <p className="text-sm text-gray-600 mb-4">
        Break down the brief into categories. What questions do you need answered? What decisions
        must you make?
      </p>
      <div className="grid md:grid-cols-2 gap-4">
        {BREAKDOWN_CATEGORIES.map(cat => (
          <div key={cat.id} className="border rounded-lg p-3 bg-gray-50">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {cat.icon} {cat.name}
            </label>
            <textarea
              value={breakdown[cat.id] ?? ''}
              onChange={e => onChange({ ...breakdown, [cat.id]: e.target.value })}
              placeholder={`Add your ${cat.name.toLowerCase()} notes...`}
              className="w-full h-24 px-3 py-2 text-sm border border-gray-200 rounded-md resize-none focus:ring-2 focus:ring-indigo-500"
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
}

function QaTab({
  brief,
  messages,
  input,
  onInputChange,
  onSubmit,
  isLoading,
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
          <div className="text-center text-gray-400 py-8">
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
                msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-800'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 text-gray-500 p-3 rounded-lg">Typing...</div>
          </div>
        )}
      </div>
      <div className="p-4 border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a clarifying question..."
            className="flex-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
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
}

function ResearchTab({ suggestions, onGenerate, isLoading }: ResearchTabProps): React.JSX.Element {
  if (isLoading) {
    return (
      <div className="p-6 text-center py-8 text-gray-500">Generating research suggestions...</div>
    );
  }

  if (!suggestions) {
    return (
      <div className="p-6 text-center py-8 text-gray-500">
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
          <div key={cat.key} className="p-4 rounded-lg bg-gray-50 border">
            <h3 className="font-semibold text-gray-800 mb-2">{cat.label}</h3>
            <ul className="space-y-1">
              {(suggestions[cat.key] ?? []).map((item, idx) => (
                <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-gray-400">•</span>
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
}

function RevealTab({ brief, breakdown, aiComparison }: RevealTabProps): React.JSX.Element {
  return (
    <div className="p-6">
      {/* Hidden Parameters Reveal */}
      <div className="mb-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
        <h3 className="font-semibold text-indigo-800 mb-3">🔓 Hidden Parameters</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          {Object.entries(brief.parameters).map(
            ([key, value]) =>
              value && (
                <div key={key} className="bg-white rounded p-2">
                  <span className="text-gray-500 text-xs">
                    {key.replaceAll(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <div className="font-medium text-gray-800">{String(value)}</div>
                </div>
              )
          )}
        </div>
      </div>

      {/* AI Comparison */}
      {aiComparison && (
        <div>
          <h3 className="font-semibold text-gray-800 mb-3">🤖 AI Breakdown Comparison</h3>
          <p className="text-sm text-gray-600 mb-4">
            Compare your breakdown with an AI-generated ideal breakdown:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {BREAKDOWN_CATEGORIES.map(cat => (
              <div key={cat.id} className="border rounded-lg overflow-hidden">
                <div className="bg-gray-100 px-3 py-2 text-sm font-medium">
                  {cat.icon} {cat.name}
                </div>
                <div className="grid grid-cols-2 divide-x">
                  <div className="p-3">
                    <div className="text-xs text-gray-500 mb-1">Your Breakdown</div>
                    <div className="text-sm text-gray-700 whitespace-pre-wrap">
                      {breakdown[cat.id] ?? <span className="text-gray-400 italic">Empty</span>}
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50/50">
                    <div className="text-xs text-blue-600 mb-1">AI Suggestion</div>
                    <ul className="text-sm text-gray-700 space-y-1">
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
