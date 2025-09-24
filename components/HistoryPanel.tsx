
import React from 'react';
import { HistoryItem } from '../types';

interface HistoryPanelProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  isLoading: boolean;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onSelect, onClear, isLoading }) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-semibold text-gray-300">History</h2>
        {history.length > 0 && (
          <button
            onClick={onClear}
            disabled={isLoading}
            className="text-xs text-gray-400 hover:text-red-400 transition-colors disabled:opacity-50"
          >
            Clear All
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto pr-1 -mr-2">
        {history.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-gray-500 text-sm">
            <p>Your generated assignments will appear here.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {history.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => onSelect(item)}
                  disabled={isLoading}
                  className="w-full text-left p-3 rounded-lg bg-gray-800/70 hover:bg-gray-700/80 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 disabled:opacity-50"
                >
                  <p className="font-semibold text-gray-200 truncate text-sm">{item.task}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {item.language} &middot; {new Date(item.timestamp).toLocaleDateString()}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default React.memo(HistoryPanel);
