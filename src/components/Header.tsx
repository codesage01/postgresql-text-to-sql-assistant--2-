import React from 'react';
import { Database, Sparkles, BookOpen, UserCheck, ShieldAlert, Bookmark, DatabaseZap } from 'lucide-react';
import { DatabaseId, UserAuth } from '../types';
import { MOCK_DATABASES } from '../data/mockDatabases';

interface HeaderProps {
  selectedDatabaseId: DatabaseId;
  onSelectDatabase: (id: DatabaseId) => void;
  userAuth: UserAuth;
  onOpenSignUpModal: () => void;
  onOpenSchemaBrowser: () => void;
  onOpenHistory: () => void;
  historyCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  selectedDatabaseId,
  onSelectDatabase,
  userAuth,
  onOpenSignUpModal,
  onOpenSchemaBrowser,
  onOpenHistory,
  historyCount,
}) => {
  return (
    <header className="sticky top-0 z-50 bg-[#09090B]/95 backdrop-blur-md border-b border-white/10 text-slate-200 shadow-xl w-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 w-full">
        
        {/* Brand Logo & Title */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/20 shrink-0">
            <DatabaseZap className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-semibold text-sm sm:text-lg tracking-tight text-white whitespace-nowrap">
                SQLWise AI
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md">
                PostgreSQL
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden md:block">
              Conversational Query & Analytics Engine
            </p>
          </div>
        </div>

        {/* Database Selector & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          
          {/* PostgreSQL Selector */}
          <div className="relative flex items-center bg-[#121214] border border-white/10 rounded-xl p-1 max-w-[110px] sm:max-w-none">
            <Database className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-indigo-400 ml-1.5 sm:ml-2 mr-1 shrink-0" />
            <select
              value={selectedDatabaseId}
              onChange={(e) => onSelectDatabase(e.target.value as DatabaseId)}
              className="bg-transparent text-[11px] sm:text-xs font-medium text-slate-200 py-1 pl-0.5 pr-4 sm:pr-6 focus:outline-none cursor-pointer truncate w-full"
            >
              {MOCK_DATABASES.map((db) => (
                <option key={db.id} value={db.id} className="bg-[#09090B] text-slate-200">
                  {db.name}
                </option>
              ))}
              {userAuth.customPostgresConfig && (
                <option value="custom_db" className="bg-[#09090B] text-indigo-300 font-semibold">
                  ⚡ Custom: {userAuth.customPostgresConfig.database}
                </option>
              )}
            </select>
          </div>

          {/* Schema Inspector Button */}
          <button
            onClick={onOpenSchemaBrowser}
            id="btn-schema-browser"
            className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-medium bg-[#121214] hover:bg-white/5 text-slate-300 border border-white/10 transition shrink-0"
            title="Inspect Schema"
          >
            <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
            <span className="hidden md:inline">Schema Browser</span>
          </button>

          {/* History Drawer Button */}
          <button
            onClick={onOpenHistory}
            id="btn-query-history"
            className="relative flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-medium bg-[#121214] hover:bg-white/5 text-slate-300 border border-white/10 transition shrink-0"
            title="View Past Queries"
          >
            <Bookmark className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden md:inline">History</span>
            {historyCount > 0 && (
              <span className="ml-0.5 sm:ml-1 px-1.5 py-0.2 text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 rounded-full">
                {historyCount}
              </span>
            )}
          </button>

          {/* Access Tier / Sign Up Modal Trigger */}
          {userAuth.isDemoMode ? (
            <button
              onClick={onOpenSignUpModal}
              id="btn-signup-full-access"
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold bg-white text-black hover:bg-slate-200 shadow-md transition transform active:scale-95 shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-600 animate-pulse shrink-0" />
              <span className="hidden sm:inline">Get Started Free</span>
              <span className="sm:hidden">Get Started</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium shrink-0">
              <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden sm:inline">{userAuth.user?.name || 'Pro Tier'}</span>
            </div>
          )}

        </div>
      </div>
    </header>
  );
};
