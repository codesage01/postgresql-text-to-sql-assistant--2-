import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, ArrowRight, MessageSquare, Sparkles } from 'lucide-react';
import { ClarificationQuestion } from '../types';

interface ClarificationCardProps {
  questions: ClarificationQuestion[];
  onConfirmClarifications: (answers: Record<string, string>) => void;
  originalPrompt: string;
}

export const ClarificationCard: React.FC<ClarificationCardProps> = ({
  questions,
  onConfirmClarifications,
  originalPrompt,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});

  const handleSelectOption = (qId: string, option: string) => {
    setAnswers(prev => ({ ...prev, [qId]: option }));
  };

  const handleCustomChange = (qId: string, val: string) => {
    setCustomAnswers(prev => ({ ...prev, [qId]: val }));
    if (val.trim()) {
      setAnswers(prev => ({ ...prev, [qId]: val }));
    }
  };

  const isComplete = questions.every(q => answers[q.id] && answers[q.id].trim().length > 0);

  const handleSubmit = () => {
    onConfirmClarifications(answers);
  };

  return (
    <div className="bg-slate-900 border-2 border-amber-500/40 rounded-2xl p-6 shadow-2xl space-y-5 relative overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200">
      
      {/* Decorative Accent Header */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-cyan-500 to-indigo-500" />

      <div className="flex items-start gap-3">
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
          <HelpCircle className="h-6 w-6 animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-100">
              Clarification Engine Activated
            </h3>
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full">
              Accuracy Check
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Your query <span className="font-semibold text-amber-200">"{originalPrompt}"</span> is slightly ambiguous. Please select your preferences below so we construct the exact PostgreSQL query needed.
          </p>
        </div>
      </div>

      {/* Clarification Questions List */}
      <div className="space-y-4 pt-2">
        {questions.map((q, idx) => {
          const selectedVal = answers[q.id];
          return (
            <div key={q.id || idx} className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-amber-400 mr-1.5">Q{idx + 1}.</span>
                  <span className="text-sm font-semibold text-slate-200">{q.question}</span>
                  {q.reasoning && (
                    <p className="text-xs text-slate-400 mt-0.5 italic">
                      Why we ask: {q.reasoning}
                    </p>
                  )}
                </div>
                {selectedVal && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                )}
              </div>

              {/* Option Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => {
                  const isSelected = selectedVal === opt;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium text-left transition border ${
                        isSelected
                          ? 'bg-amber-500/20 border-amber-500 text-amber-200 ring-1 ring-amber-500/50'
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {/* Custom Input Option */}
              <div className="flex items-center gap-2 pt-1">
                <MessageSquare className="h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Or enter custom requirement..."
                  value={customAnswers[q.id] || ''}
                  onChange={(e) => handleCustomChange(q.id, e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/60"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation CTA */}
      <div className="flex items-center justify-between pt-2">
        <span className="text-xs text-slate-400">
          {Object.keys(answers).length} of {questions.length} answered
        </span>

        <button
          onClick={handleSubmit}
          disabled={!isComplete}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-amber-500/20 transition transform active:scale-95"
        >
          <Sparkles className="h-4 w-4 text-slate-950" />
          <span>Confirm & Generate Precise SQL</span>
          <ArrowRight className="h-4 w-4 text-slate-950" />
        </button>
      </div>

    </div>
  );
};
