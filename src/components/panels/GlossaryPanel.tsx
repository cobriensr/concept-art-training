import React, { useState } from 'react';
import { Modal } from '../ui';
import { GLOSSARY } from '../../data';

interface GlossaryPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Glossary panel for terminology definitions
 */
export function GlossaryPanel({ isOpen, onClose }: GlossaryPanelProps): React.JSX.Element {
  const [search, setSearch] = useState('');

  const filteredTerms = Object.entries(GLOSSARY).filter(([term]) =>
    term.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="📚 Terminology Glossary" size="2xl">
      <div className="p-4 border-b">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search terms..."
          className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          aria-label="Search glossary terms"
        />
      </div>
      <div className="p-4 max-h-[60vh] overflow-y-auto">
        {filteredTerms.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No terms found matching "{search}"</p>
        ) : (
          <div className="space-y-3">
            {filteredTerms.map(([term, definition]) => (
              <div key={term} className="p-3 bg-slate-50 rounded-lg">
                <div className="font-semibold text-indigo-700 capitalize">{term}</div>
                <div className="text-sm text-gray-600 mt-1">{definition}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}

export default GlossaryPanel;
