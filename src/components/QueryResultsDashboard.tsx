import React, { useState } from 'react';
import {
  Table as TableIcon,
  BarChart3,
  Code2,
  Download,
  Copy,
  Check,
  Play,
  Sparkles,
  Info,
  Clock,
  Layers,
  ChevronLeft,
  ChevronRight,
  Search,
  PieChart as PieIcon,
  LineChart as LineIcon,
  BarChart as BarIcon,
  FileSpreadsheet,
  FileJson,
  FileCode,
  Share2,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { ExecutionResult, GeneratedSqlResponse } from '../types';

interface QueryResultsDashboardProps {
  executionResult: ExecutionResult | null;
  generatedResponse: GeneratedSqlResponse | null;
  onReRunSql: (newSql: string) => void;
  isExecuting: boolean;
  onFollowUpClick: (prompt: string) => void;
}

const CHART_COLORS = ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#fb923c', '#4ade80'];

export const QueryResultsDashboard: React.FC<QueryResultsDashboardProps> = ({
  executionResult,
  generatedResponse,
  onReRunSql,
  isExecuting,
  onFollowUpClick,
}) => {
  const [activeTab, setActiveTab] = useState<'table' | 'chart' | 'sql' | 'export'>('table');
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  // Editable SQL state
  const [editedSql, setEditedSql] = useState<string>(
    executionResult?.sql || generatedResponse?.sql || ''
  );

  // Chart customization state
  const [selectedChartType, setSelectedChartType] = useState<'bar' | 'line' | 'pie'>('bar');

  React.useEffect(() => {
    if (executionResult?.sql) {
      setEditedSql(executionResult.sql);
    } else if (generatedResponse?.sql) {
      setEditedSql(generatedResponse.sql);
    }
  }, [executionResult, generatedResponse]);

  if (!executionResult && !generatedResponse) return null;

  const handleCopySql = () => {
    const textToCopy = editedSql || generatedResponse?.sql || '';
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Table filtering and sorting
  const rows = executionResult?.rows || [];
  const columns = executionResult?.columns || [];

  const filteredRows = rows.filter(r =>
    Object.values(r).some(val =>
      String(val).toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const sortedRows = [...filteredRows].sort((a, b) => {
    if (!sortColumn) return 0;
    const valA = a[sortColumn];
    const valB = b[sortColumn];
    if (valA === valB) return 0;
    if (valA === null || valA === undefined) return 1;
    if (valB === null || valB === undefined) return -1;

    const cmp = typeof valA === 'number' && typeof valB === 'number'
      ? valA - valB
      : String(valA).localeCompare(String(valB));

    return sortDirection === 'asc' ? cmp : -cmp;
  });

  const totalPages = Math.ceil(sortedRows.length / pageSize) || 1;
  const paginatedRows = sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (col: string) => {
    if (sortColumn === col) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(col);
      setSortDirection('asc');
    }
  };

  // Export handlers
  const exportCsv = () => {
    if (!rows.length) return;
    const headers = columns.join(',');
    const csvLines = rows.map(r => columns.map(c => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','));
    const content = [headers, ...csvLines].join('\n');
    downloadFile(content, 'postgres_query_results.csv', 'text/csv');
  };

  const exportJson = () => {
    const content = JSON.stringify(rows, null, 2);
    downloadFile(content, 'postgres_query_results.json', 'application/json');
  };

  const exportTsv = () => {
    if (!rows.length) return;
    const headers = columns.join('\t');
    const lines = rows.map(r => columns.map(c => String(r[c] ?? '').replace(/\t/g, ' ')).join('\t'));
    const content = [headers, ...lines].join('\n');
    downloadFile(content, 'postgres_query_results.tsv', 'text/tab-separated-values');
  };

  const exportSqlDump = () => {
    const tableName = 'exported_query_results';
    const lines = rows.map(r => {
      const vals = columns.map(c => {
        const v = r[c];
        if (v === null || v === undefined) return 'NULL';
        if (typeof v === 'number') return v;
        return `'${String(v).replace(/'/g, "''")}'`;
      }).join(', ');
      return `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${vals});`;
    });
    const content = `-- Exported PostgreSQL Results\n-- Generated on ${new Date().toISOString()}\n\n` + lines.join('\n');
    downloadFile(content, 'postgres_export.sql', 'text/plain');
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Numeric Keys for Charts
  const numericKeys = columns.filter(col =>
    rows.some(r => typeof r[col] === 'number')
  );
  const stringKeys = columns.filter(col =>
    rows.some(r => typeof r[col] === 'string')
  );

  const xAxisKey = stringKeys[0] || columns[0] || 'id';
  const yAxisKey = numericKeys[0] || columns[1] || 'value';

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden mt-6">
      
      {/* Top Explanation Banner for Non-Technical Stakeholders */}
      {generatedResponse?.explanation && (
        <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-950 p-4 border-b border-indigo-900/40">
          <div className="flex items-start gap-3 max-w-7xl mx-auto">
            <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 shrink-0 mt-0.5">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                Conversational Plain-English Explanation
              </h4>
              <p className="text-xs text-slate-200 leading-relaxed">
                {generatedResponse.explanation}
              </p>
              {generatedResponse.assumptions && generatedResponse.assumptions.length > 0 && (
                <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
                  <Info className="h-3 w-3 text-cyan-400" />
                  <span>Assumptions: {generatedResponse.assumptions.join(' • ')}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PostgreSQL Syntax or Compiler Engine Error Alert Banner */}
      {executionResult?.error && (
        <div className="bg-rose-950/90 p-4 border-b border-rose-800/80 shadow-lg">
          <div className="flex items-start gap-3 max-w-7xl mx-auto">
            <div className="p-2 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-400 shrink-0 mt-0.5">
              <AlertTriangle className="h-5 w-5 animate-pulse" />
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-extrabold text-rose-300 uppercase tracking-wider">
                    SQL Compiler Execution Error
                  </h4>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-900/80 border border-rose-700 text-rose-200">
                    REAL SQL ENGINE LOG
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('sql')}
                  className="text-xs text-rose-300 hover:text-white underline font-semibold transition"
                >
                  Inspect & Fix Query in Sandbox →
                </button>
              </div>

              {/* Terminal Style Error Log Box */}
              <div className="relative rounded-lg bg-black/70 border border-rose-800/80 p-3 font-mono text-xs text-rose-300 overflow-x-auto">
                <div className="flex items-center justify-between text-[11px] text-rose-400/80 border-b border-rose-900/60 pb-1.5 mb-2">
                  <span>STATUS: FAILED_TO_COMPILE</span>
                  <span>ENGINE: AlaSQL Compiler v4.x</span>
                </div>
                <pre className="whitespace-pre-wrap leading-relaxed text-rose-200">
                  {executionResult.error}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dashboard Metrics Bar & Navigation Tabs */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 overflow-x-auto max-w-full no-scrollbar">
          <button
            onClick={() => setActiveTab('table')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 whitespace-nowrap ${
              activeTab === 'table'
                ? 'bg-cyan-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <TableIcon className="h-3.5 w-3.5" />
            <span>Data Results ({rows.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('chart')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 whitespace-nowrap ${
              activeTab === 'chart'
                ? 'bg-cyan-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Visualizer</span>
          </button>

          <button
            onClick={() => setActiveTab('sql')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 whitespace-nowrap ${
              activeTab === 'sql'
                ? 'bg-cyan-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>SQL Editor</span>
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 whitespace-nowrap ${
              activeTab === 'export'
                ? 'bg-cyan-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export & Share</span>
          </button>
        </div>

        {/* Status Metrics */}
        {executionResult && (
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-cyan-400" />
              <span>Rows: <strong className="text-slate-200">{executionResult.rowCount}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-emerald-400" />
              <span>Latency: <strong className="text-slate-200">{executionResult.executionTimeMs} ms</strong></span>
            </div>
          </div>
        )}

      </div>

      {/* TAB 1: DATA RESULTS TABLE */}
      {activeTab === 'table' && (
        <div className="p-4 space-y-3">
          
          {/* Table Search & Pagination Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search result rows..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
              />
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-1 rounded bg-slate-800 border border-slate-700 disabled:opacity-40 hover:bg-slate-700 text-slate-200"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="p-1 rounded bg-slate-800 border border-slate-700 disabled:opacity-40 hover:bg-slate-700 text-slate-200"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/80">
            {columns.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No data returned from query.
              </div>
            ) : (
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                  <tr>
                    {columns.map((col) => (
                      <th
                        key={col}
                        onClick={() => handleSort(col)}
                        className="p-3 cursor-pointer hover:text-white transition whitespace-nowrap"
                      >
                        <div className="flex items-center gap-1">
                          <span>{col}</span>
                          {sortColumn === col && (
                            <span className="text-cyan-400 font-bold">
                              {sortDirection === 'asc' ? '↑' : '↓'}
                            </span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                  {paginatedRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/60 transition">
                      {columns.map((col) => {
                        const val = row[col];
                        const isNum = typeof val === 'number';
                        return (
                          <td key={col} className={`p-3 whitespace-nowrap ${isNum ? 'text-cyan-300 font-medium' : 'text-slate-200'}`}>
                            {val === null || val === undefined ? (
                              <span className="text-slate-600 italic">null</span>
                            ) : typeof val === 'boolean' ? (
                              <span className={val ? 'text-emerald-400' : 'text-rose-400'}>{String(val)}</span>
                            ) : (
                              String(val)
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: DATA VISUALIZER */}
      {activeTab === 'chart' && (
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-cyan-400" />
              <span>Automated Data Visualization</span>
            </h4>

            {/* Chart Type Toggles */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setSelectedChartType('bar')}
                className={`p-1.5 rounded text-xs font-medium flex items-center gap-1 ${
                  selectedChartType === 'bar' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400'
                }`}
              >
                <BarIcon className="h-3.5 w-3.5" /> Bar
              </button>
              <button
                onClick={() => setSelectedChartType('line')}
                className={`p-1.5 rounded text-xs font-medium flex items-center gap-1 ${
                  selectedChartType === 'line' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400'
                }`}
              >
                <LineIcon className="h-3.5 w-3.5" /> Line
              </button>
              <button
                onClick={() => setSelectedChartType('pie')}
                className={`p-1.5 rounded text-xs font-medium flex items-center gap-1 ${
                  selectedChartType === 'pie' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400'
                }`}
              >
                <PieIcon className="h-3.5 w-3.5" /> Pie
              </button>
            </div>
          </div>

          <div className="h-80 bg-slate-950/80 rounded-xl p-4 border border-slate-800 flex items-center justify-center">
            {rows.length === 0 ? (
              <p className="text-xs text-slate-500">No numeric data available to render chart.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                {selectedChartType === 'bar' ? (
                  <BarChart data={rows}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey={xAxisKey} stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' }}
                    />
                    <Bar dataKey={yAxisKey} fill="#38bdf8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : selectedChartType === 'line' ? (
                  <LineChart data={rows}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey={xAxisKey} stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' }}
                    />
                    <Line type="monotone" dataKey={yAxisKey} stroke="#38bdf8" strokeWidth={3} dot={{ r: 4, fill: '#38bdf8' }} />
                  </LineChart>
                ) : (
                  <PieChart>
                    <Pie
                      data={rows}
                      dataKey={yAxisKey}
                      nameKey={xAxisKey}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ name }) => String(name || '')}
                    >
                      {rows.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }} />
                  </PieChart>
                )}
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: POSTGRESQL EDITOR & RE-RUN */}
      {activeTab === 'sql' && (
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Code2 className="h-4 w-4 text-cyan-400" />
              <span>PostgreSQL Raw Query Sandbox</span>
            </h4>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopySql}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-slate-400" />}
                <span>{copied ? 'Copied' : 'Copy SQL'}</span>
              </button>

              <button
                onClick={() => {
                  onReRunSql(editedSql);
                }}
                disabled={isExecuting || !editedSql.trim()}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition shadow-md active:scale-95 disabled:opacity-50"
              >
                {isExecuting ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-slate-950" />
                    <span>Compiling...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-slate-950" />
                    <span>Run Query</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="relative rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-cyan-300">
            <textarea
              value={editedSql}
              onChange={(e) => setEditedSql(e.target.value)}
              rows={8}
              className="w-full bg-transparent focus:outline-none resize-y leading-relaxed text-slate-200"
              placeholder="Enter custom SQL query (e.g. SELECT * FROM orders WHERE total_amount > 100)..."
            />
          </div>

          {/* Real SQL Engine Console / Diagnostic Output Terminal */}
          <div className="rounded-xl border border-slate-800 bg-black/90 p-4 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between text-slate-400 text-[11px] border-b border-slate-800 pb-2">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cyan-500 animate-pulse"></span>
                <span>REAL SQL COMPILER CONSOLE LOG</span>
              </span>
              <span>AlaSQL WebAssembly/JS Engine</span>
            </div>

            {executionResult?.error ? (
              <div className="text-rose-400 space-y-1 pt-1">
                <div className="flex items-center gap-2 text-rose-300 font-bold">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
                  <span>COMPILATION_FAILED</span>
                </div>
                <div className="bg-rose-950/60 p-3 rounded-lg border border-rose-900/60 leading-relaxed text-rose-200 whitespace-pre-wrap">
                  {executionResult.error}
                </div>
              </div>
            ) : (
              <div className="text-emerald-400 space-y-1 pt-1">
                <div className="flex items-center gap-2 text-emerald-300 font-bold">
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>COMPILATION_SUCCESSFUL ({executionResult?.rowCount || 0} rows returned in {executionResult?.executionTimeMs || 0}ms)</span>
                </div>
                <div className="text-slate-400 text-[11px]">
                  Query parsed, AST validated, and executed against active database schema. Switch to "Data Results" tab to view output grid.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: EXPORT & SHARE */}
      {activeTab === 'export' && (
        <div className="p-6 space-y-5">
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Download className="h-4 w-4 text-cyan-400" />
            <span>Export Query Results & Artifacts</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            
            <button
              onClick={exportCsv}
              className="flex flex-col items-start gap-2 p-4 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 text-left transition group"
            >
              <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 group-hover:scale-105 transition">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-100 block">CSV File (.csv)</span>
                <span className="text-[11px] text-slate-400">Comma separated spreadsheet format</span>
              </div>
            </button>

            <button
              onClick={exportJson}
              className="flex flex-col items-start gap-2 p-4 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 text-left transition group"
            >
              <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 group-hover:scale-105 transition">
                <FileJson className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-100 block">JSON Output (.json)</span>
                <span className="text-[11px] text-slate-400">Structured JSON array of record objects</span>
              </div>
            </button>

            <button
              onClick={exportTsv}
              className="flex flex-col items-start gap-2 p-4 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 text-left transition group"
            >
              <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 group-hover:scale-105 transition">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-100 block">TSV / Excel (.tsv)</span>
                <span className="text-[11px] text-slate-400">Tab separated format for MS Excel</span>
              </div>
            </button>

            <button
              onClick={exportSqlDump}
              className="flex flex-col items-start gap-2 p-4 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 text-left transition group"
            >
              <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 group-hover:scale-105 transition">
                <FileCode className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-100 block">SQL Insert Dump (.sql)</span>
                <span className="text-[11px] text-slate-400">Standard PostgreSQL INSERT statements</span>
              </div>
            </button>

          </div>
        </div>
      )}

      {/* Suggested Follow-up Prompts */}
      {generatedResponse?.suggestedFollowUps && generatedResponse.suggestedFollowUps.length > 0 && (
        <div className="bg-slate-950/90 p-4 border-t border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Suggested Conversational Follow-Up Questions:
          </span>
          <div className="flex flex-wrap gap-2">
            {generatedResponse.suggestedFollowUps.map((f, i) => (
              <button
                key={i}
                onClick={() => onFollowUpClick(f)}
                className="text-xs px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-300 transition"
              >
                💬 {f}
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
