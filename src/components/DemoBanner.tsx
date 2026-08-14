import React from 'react';
import { Info, ArrowRight, ShieldCheck, Database } from 'lucide-react';

interface DemoBannerProps {
  onOpenSignUpModal: () => void;
  isDemoMode: boolean;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({ onOpenSignUpModal, isDemoMode }) => {
  if (!isDemoMode) return null;

  return (
    <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-indigo-900/40 text-slate-300 py-2.5 px-4 text-xs">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-ping" />
          <span className="font-semibold text-amber-300 uppercase tracking-wider text-[11px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
            Demo Access Mode
          </span>
          <span className="text-slate-300 hidden md:inline">
            Exploring pre-loaded PostgreSQL sample schemas with conversational AI & clarification engine.
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-[11px] hidden lg:inline flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Secure Read-Only Sandbox
          </span>
          <button
            onClick={onOpenSignUpModal}
            className="flex items-center gap-1 font-semibold text-cyan-300 hover:text-cyan-200 underline underline-offset-2 transition"
          >
            <span>Connect Custom PostgreSQL DB</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
