/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DemoBanner } from './components/DemoBanner';
import { QueryInputSection } from './components/QueryInputSection';
import { ClarificationCard } from './components/ClarificationCard';
import { QueryResultsDashboard } from './components/QueryResultsDashboard';
import { SchemaBrowserModal } from './components/SchemaBrowserModal';
import { SignUpModal } from './components/SignUpModal';
import { QueryHistorySidebar } from './components/QueryHistorySidebar';

import {
  DatabaseId,
  DatabaseSchema,
  GeneratedSqlResponse,
  ExecutionResult,
  QueryHistoryItem,
  UserAuth,
  ClarificationQuestion
} from './types';
import { MOCK_DATABASES } from './data/mockDatabases';
import { generateSqlFromPrompt } from './services/api';
import { executeQueryOnMockDb } from './services/queryEngine';
import { Database, Sparkles, MessageSquare, ShieldCheck, Zap } from 'lucide-react';

export default function App() {
  const [selectedDatabaseId, setSelectedDatabaseId] = useState<DatabaseId>('ecommerce_db');
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Clarification Engine State
  const [clarificationQuestions, setClarificationQuestions] = useState<ClarificationQuestion[] | null>(null);

  // Response & Execution States
  const [generatedResponse, setGeneratedResponse] = useState<GeneratedSqlResponse | null>(null);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);

  // Modals & Drawers
  const [isSignUpModalOpen, setIsSignUpModalOpen] = useState<boolean>(false);
  const [isSchemaBrowserOpen, setIsSchemaBrowserOpen] = useState<boolean>(false);
  const [isHistorySidebarOpen, setIsHistorySidebarOpen] = useState<boolean>(false);

  // User Auth & Integration State
  const [userAuth, setUserAuth] = useState<UserAuth>({
    isDemoMode: true,
    isLoggedIn: false
  });

  // Query History
  const [historyItems, setHistoryItems] = useState<QueryHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('text2sql_query_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('text2sql_query_history', JSON.stringify(historyItems));
    } catch {
      // ignore
    }
  }, [historyItems]);

  const currentSchema: DatabaseSchema =
    MOCK_DATABASES.find(d => d.id === selectedDatabaseId) || MOCK_DATABASES[0];

  const handleGenerateSql = async (
    e?: React.FormEvent,
    clarificationAnswers?: Record<string, string>
  ) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setClarificationQuestions(null);

    try {
      const res = await generateSqlFromPrompt(
        prompt,
        selectedDatabaseId,
        undefined,
        clarificationAnswers
      );

      if (res.isAmbiguous && res.clarificationQuestions && res.clarificationQuestions.length > 0) {
        setClarificationQuestions(res.clarificationQuestions);
        setGeneratedResponse(null);
        setExecutionResult(null);
      } else {
        setGeneratedResponse(res);
        setClarificationQuestions(null);

        if (res.sql) {
          const execRes = executeQueryOnMockDb(res.sql, selectedDatabaseId);
          setExecutionResult(execRes);

          // Add to history
          const newItem: QueryHistoryItem = {
            id: Date.now().toString(),
            timestamp: Date.now(),
            prompt,
            sql: res.sql,
            databaseId: selectedDatabaseId,
            rowCount: execRes.rowCount,
            executionTimeMs: execRes.executionTimeMs,
            explanation: res.explanation,
            chartRecommendation: res.chartRecommendation,
            isFavorite: false
          };
          setHistoryItems(prev => [newItem, ...prev.slice(0, 24)]);
        }
      }
    } catch (err: any) {
      console.error('Error generating query:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmClarifications = (answers: Record<string, string>) => {
    handleGenerateSql(undefined, answers);
  };

  const handleReRunSql = (newSql: string) => {
    setIsLoading(true);
    setTimeout(() => {
      const execRes = executeQueryOnMockDb(newSql, selectedDatabaseId);
      setExecutionResult(execRes);
      setIsLoading(false);
    }, 200);
  };

  const handleFollowUpClick = (followUpPrompt: string) => {
    setPrompt(followUpPrompt);
    // Auto submit follow-up
    setTimeout(() => {
      setIsLoading(true);
      generateSqlFromPrompt(followUpPrompt, selectedDatabaseId)
        .then(res => {
          setGeneratedResponse(res);
          if (res.sql) {
            const exec = executeQueryOnMockDb(res.sql, selectedDatabaseId);
            setExecutionResult(exec);
          }
        })
        .finally(() => setIsLoading(false));
    }, 100);
  };

  const handleSelectHistoryItem = (item: QueryHistoryItem) => {
    setPrompt(item.prompt);
    setSelectedDatabaseId(item.databaseId);
    handleReRunSql(item.sql);
  };

  const handleToggleFavorite = (id: string) => {
    setHistoryItems(prev =>
      prev.map(i => (i.id === id ? { ...i, isFavorite: !i.isFavorite } : i))
    );
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white max-w-full overflow-x-hidden">
      
      {/* Top Header */}
      <Header
        selectedDatabaseId={selectedDatabaseId}
        onSelectDatabase={(id) => {
          setSelectedDatabaseId(id);
          setClarificationQuestions(null);
        }}
        userAuth={userAuth}
        onOpenSignUpModal={() => setIsSignUpModalOpen(true)}
        onOpenSchemaBrowser={() => setIsSchemaBrowserOpen(true)}
        onOpenHistory={() => setIsHistorySidebarOpen(true)}
        historyCount={historyItems.length}
      />

      {/* Demo Access Mode Banner */}
      <DemoBanner
        onOpenSignUpModal={() => setIsSignUpModalOpen(true)}
        isDemoMode={userAuth.isDemoMode}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-4 sm:space-y-6">
        
        {/* Intro Tagline */}
        <div className="text-center space-y-2 max-w-2xl mx-auto pt-1 sm:pt-2 pb-1">
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white">
            Conversational <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-amber-300 bg-clip-text text-transparent">Text-to-SQL</span> Engine
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 px-2">
            Empower non-technical teams to query PostgreSQL databases safely with natural language & AI clarification accuracy checks.
          </p>
        </div>

        {/* Input Section */}
        <QueryInputSection
          currentSchema={currentSchema}
          prompt={prompt}
          onChangePrompt={setPrompt}
          onSubmit={handleGenerateSql}
          isLoading={isLoading}
        />

        {/* Clarification Engine Card */}
        {clarificationQuestions && clarificationQuestions.length > 0 && (
          <ClarificationCard
            questions={clarificationQuestions}
            onConfirmClarifications={handleConfirmClarifications}
            originalPrompt={prompt}
          />
        )}

        {/* Results & Visualizer Dashboard */}
        <QueryResultsDashboard
          executionResult={executionResult}
          generatedResponse={generatedResponse}
          onReRunSql={handleReRunSql}
          isExecuting={isLoading}
          onFollowUpClick={handleFollowUpClick}
        />

        {/* Initial Empty State Placeholder when no query has run yet */}
        {!executionResult && !clarificationQuestions && !isLoading && (
          <div className="border border-dashed border-slate-800 rounded-2xl p-10 text-center space-y-4 bg-slate-900/30 my-8">
            <div className="h-12 w-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-cyan-400 shadow-inner">
              <Zap className="h-6 w-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="text-sm font-bold text-slate-200">
                Ready to Query PostgreSQL
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Choose a suggested prompt above or enter a question in plain English. The AI will convert it to valid PostgreSQL, explain the logic, and render interactive data visualizations.
              </p>
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>PostgreSQL Text-to-SQL Assistant • Read-Only Execution Sandbox</span>
          </div>
          <p>© 2026 Powered by Gemini AI & Express PostgreSQL Driver</p>
        </div>
      </footer>

      {/* Modals & Sidebar Drawers */}
      <SchemaBrowserModal
        isOpen={isSchemaBrowserOpen}
        onClose={() => setIsSchemaBrowserOpen(false)}
        schema={currentSchema}
      />

      <SignUpModal
        isOpen={isSignUpModalOpen}
        onClose={() => setIsSignUpModalOpen(false)}
        onSuccess={(authData) => {
          setUserAuth(prev => ({ ...prev, ...authData }));
        }}
      />

      <QueryHistorySidebar
        isOpen={isHistorySidebarOpen}
        onClose={() => setIsHistorySidebarOpen(false)}
        historyItems={historyItems}
        onSelectHistoryItem={handleSelectHistoryItem}
        onToggleFavorite={handleToggleFavorite}
        onClearHistory={() => setHistoryItems([])}
      />

    </div>
  );
}
