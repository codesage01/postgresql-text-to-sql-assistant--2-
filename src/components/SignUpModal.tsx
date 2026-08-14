import React, { useState } from 'react';
import { X, Sparkles, Database, CheckCircle2, ShieldCheck, Lock, ArrowRight, RefreshCw } from 'lucide-react';
import { UserAuth } from '../types';
import { testPostgresConnection } from '../services/api';

interface SignUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (authData: Partial<UserAuth>) => void;
}

export const SignUpModal: React.FC<SignUpModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'signup' | 'postgres'>('postgres');
  
  // Sign up fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [org, setOrg] = useState('');

  // Postgres fields
  const [connString, setConnString] = useState('');
  const [host, setHost] = useState('db.postgres-cloud.internal');
  const [port, setPort] = useState('5432');
  const [database, setDatabase] = useState('analytics_production');
  const [username, setUsername] = useState('pg_admin');
  const [password, setPassword] = useState('••••••••••••');
  const [ssl, setSsl] = useState(true);

  const [isTesting, setIsTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestStatus(null);
    try {
      const res = await testPostgresConnection({
        connectionString: connString.trim() || undefined,
        host,
        port: parseInt(port) || 5432,
        database,
        username,
        ssl
      });
      setTestStatus(res);
    } catch (err: any) {
      setTestStatus({ success: false, message: err.message || 'Connection test failed' });
    } finally {
      setIsTesting(false);
    }
  };

  const handleCompleteSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    onSuccess({
      isDemoMode: false,
      isLoggedIn: true,
      user: {
        name: name || 'Database Architect',
        email: email || 'admin@company.com',
        organization: org || 'Enterprise Workspace',
        plan: 'pro'
      },
      customPostgresConfig: {
        host,
        port: parseInt(port) || 5432,
        database: database || 'analytics_production',
        username: username || 'pg_admin',
        ssl,
        connectionString: connString || undefined
      }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-slate-950 px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Unlock Full Platform Integration
              </h3>
              <p className="text-xs text-slate-400">
                Connect your PostgreSQL database & enable custom workspace rules
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 text-xs font-semibold text-slate-400">
          <button
            onClick={() => setActiveTab('postgres')}
            className={`flex-1 py-3 text-center transition border-b-2 ${
              activeTab === 'postgres'
                ? 'border-cyan-500 text-cyan-300 bg-slate-900/60'
                : 'border-transparent hover:text-slate-200'
            }`}
          >
            🔌 PostgreSQL Connection
          </button>
          <button
            onClick={() => setActiveTab('signup')}
            className={`flex-1 py-3 text-center transition border-b-2 ${
              activeTab === 'signup'
                ? 'border-cyan-500 text-cyan-300 bg-slate-900/60'
                : 'border-transparent hover:text-slate-200'
            }`}
          >
            👤 Account & Team Profile
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleCompleteSignUp} className="p-6 space-y-5">
          
          {activeTab === 'postgres' && (
            <div className="space-y-4">
              
              {/* Connection String Input */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  PostgreSQL Connection URI (Optional)
                </label>
                <input
                  type="text"
                  placeholder="postgresql://username:password@host:5432/dbname?sslmode=require"
                  value={connString}
                  onChange={(e) => setConnString(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 font-mono placeholder-slate-600 focus:outline-none focus:border-cyan-500/80"
                />
              </div>

              <div className="relative flex items-center my-2">
                <div className="flex-grow border-t border-slate-800" />
                <span className="flex-shrink mx-3 text-[10px] text-slate-500 font-semibold uppercase">Or specify parameters</span>
                <div className="flex-grow border-t border-slate-800" />
              </div>

              {/* Grid Parameters */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Host / Endpoint</label>
                  <input
                    type="text"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500/80"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Port</label>
                  <input
                    type="text"
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500/80"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Database Name</label>
                  <input
                    type="text"
                    value={database}
                    onChange={(e) => setDatabase(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500/80"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500/80"
                  />
                </div>
              </div>

              {/* Connection Status Response Box */}
              {testStatus && (
                <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                  testStatus.success
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{testStatus.message}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition"
                >
                  {isTesting ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Database className="h-3.5 w-3.5 text-cyan-400" />}
                  <span>Test Connection</span>
                </button>

                <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>SSL Encrypted</span>
                </div>
              </div>

            </div>
          )}

          {activeTab === 'signup' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Vansh Gupta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/80"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Work Email</label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/80"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Organization / Workspace</label>
                <input
                  type="text"
                  placeholder="Acme Analytics Inc"
                  value={org}
                  onChange={(e) => setOrg(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/80"
                />
              </div>
            </div>
          )}

          {/* Footer Submit */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              ⚡ Instant setup with zero downtime
            </span>

            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-slate-950 bg-gradient-to-r from-cyan-400 via-emerald-400 to-indigo-400 hover:from-cyan-300 hover:to-indigo-300 shadow-lg shadow-cyan-500/20 transition transform active:scale-95"
            >
              <span>Enable Full Integration</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
