import React from 'react';
import { X, Clock, Bookmark, Play, Trash2, Database } from 'lucide-react';
import { QueryHistoryItem } from '../types';

interface QueryHistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  historyItems: QueryHistoryItem[];
  onSelectHistoryItem: (item: QueryHistoryItem) => void;
  onToggleFavorite: (id: string) => void;
  onClearHistory: () => void;
}

export const QueryHistorySidebar: React.FC<QueryHistorySidebarProps> = ({
  isOpen,
  onClose,
  historyItems,
  onSelectHistoryItem,
  onToggleFavorite,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex justify-end">
      <div className="bg-slate-900 border-l border-slate-800 w-full max-w-md h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-100">
              Query History & Saved Snippets
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {historyItems.length > 0 && (
              <button
                onClick={onClearHistory}
                className="text-[11px] text-rose-400 hover:text-rose-300 p-1 transition"
                title="Clear all history"
              >
                Clear
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {historyItems.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-500">
              No query history yet. Run natural language prompts to save snippets!
            </div>
          ) : (
            historyItems.map((item) => (
              <div
                key={item.id}
                className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-3.5 space-y-2 hover:border-slate-700 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-200 line-clamp-2">
                    "{item.prompt}"
                  </p>
                  <button
                    onClick={() => onToggleFavorite(item.id)}
                    className="p-1 text-slate-500 hover:text-amber-400"
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${item.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                </div>

                <div className="bg-slate-900 rounded p-2 text-[10px] font-mono text-cyan-300 truncate border border-slate-800/60">
                  {item.sql}
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-slate-500">
                      <Database className="h-3 w-3" /> {item.databaseId}
                    </span>
                    <span>• {item.rowCount} rows</span>
                  </div>

                  <button
                    onClick={() => {
                      onSelectHistoryItem(item);
                      onClose();
                    }}
                    className="flex items-center gap-1 font-semibold text-cyan-400 hover:text-cyan-300"
                  >
                    <Play className="h-3 w-3 fill-cyan-400" />
                    <span>Re-Run</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};
