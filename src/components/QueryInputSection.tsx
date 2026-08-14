import React, { useState } from 'react';
import { Sparkles, CornerDownLeft, Lightbulb, Database, RefreshCw, Wand2 } from 'lucide-react';
import { DatabaseSchema } from '../types';

interface QueryInputSectionProps {
  currentSchema: DatabaseSchema;
  prompt: string;
  onChangePrompt: (val: string) => void;
  onSubmit: (e?: React.FormEvent) => void;
  isLoading: boolean;
}

export const QueryInputSection: React.FC<QueryInputSectionProps> = ({
  currentSchema,
  prompt,
  onChangePrompt,
  onSubmit,
  isLoading,
}) => {
  const [activeSuggestion, setActiveSuggestion] = useState<string | null>(null);

  const handleSuggestionClick = (suggested: string) => {
    setActiveSuggestion(suggested);
    onChangePrompt(suggested);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-xl backdrop-blur">
      
      {/* Schema Context Header */}
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-semibold text-slate-200">
            {currentSchema.name}
          </span>
          <span className="text-[11px] text-slate-400">
            ({currentSchema.tables.length} PostgreSQL tables)
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="hidden sm:inline">Press</span>
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-800 border border-slate-700 rounded text-slate-300">
            ⌘ + Enter
          </kbd>
          <span className="hidden sm:inline">to generate SQL</span>
        </div>
      </div>

      {/* Main Textarea Input Container */}
      <form onSubmit={onSubmit} className="w-full">
        <div className="rounded-xl bg-slate-950/90 border border-slate-800 focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all shadow-inner overflow-hidden flex flex-col">
          <textarea
            value={prompt}
            onChange={(e) => onChangePrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={3}
            placeholder="Ask anything in plain English... (e.g. 'Show top 5 customers by revenue in 2026' or 'Which products are low in stock?')"
            className="w-full bg-transparent text-sm text-slate-100 p-3.5 sm:p-4 placeholder-slate-500 focus:outline-none resize-none leading-relaxed"
            disabled={isLoading}
          />

          {/* Dedicated Action Bar below textarea (prevents text overlap) */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 bg-slate-900/60 border-t border-slate-800/80">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="hidden sm:inline">Press</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-800 border border-slate-700 rounded text-slate-300">
                ⌘ + Enter
              </kbd>
              <span className="hidden sm:inline">to generate SQL</span>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {prompt.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangePrompt('')}
                  className="text-xs text-slate-400 hover:text-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-800 transition"
                  title="Clear input"
                >
                  Clear
                </button>
              )}

              <button
                type="submit"
                disabled={isLoading || !prompt.trim()}
                id="btn-generate-sql"
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-xs text-white bg-gradient-to-r from-indigo-500 via-indigo-600 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 disabled:opacity-40 disabled:cursor-not-allowed shadow-md transition transform active:scale-95"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-200" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-3.5 w-3.5 text-cyan-200" />
                    <span>Generate SQL</span>
                    <CornerDownLeft className="h-3 w-3 opacity-70 hidden sm:inline" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Natural Language Query Suggestions Chips */}
      <div className="mt-4 pt-3 border-t border-slate-800/80">
        <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-slate-400">
          <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
          <span>Natural Language Suggestions:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {currentSchema.suggestedPrompts.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSuggestionClick(s)}
              className={`text-left text-xs px-3 py-1.5 rounded-lg border transition duration-150 ${
                prompt === s
                  ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300 font-medium'
                  : 'bg-slate-800/50 hover:bg-slate-800 border-slate-700/60 text-slate-300 hover:text-white'
              }`}
            >
              ✨ {s}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
