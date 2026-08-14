import React, { useState } from 'react';
import { X, Table as TableIcon, Key, Link2, Hash, Layers, Eye } from 'lucide-react';
import { DatabaseSchema, TableDefinition } from '../types';

interface SchemaBrowserModalProps {
  isOpen: boolean;
  onClose: () => void;
  schema: DatabaseSchema;
}

export const SchemaBrowserModal: React.FC<SchemaBrowserModalProps> = ({
  isOpen,
  onClose,
  schema,
}) => {
  const [selectedTableName, setSelectedTableName] = useState<string>(
    schema.tables[0]?.name || ''
  );
  const [activeTab, setActiveTab] = useState<'columns' | 'sample'>('columns');

  if (!isOpen) return null;

  const selectedTable: TableDefinition =
    schema.tables.find(t => t.name === selectedTableName) || schema.tables[0];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <TableIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                PostgreSQL Schema Browser
              </h3>
              <p className="text-xs text-slate-400">
                {schema.name} • {schema.tables.length} tables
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

        {/* Modal Body: Left Sidebar + Right Content */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Tables List Sidebar */}
          <div className="w-full md:w-64 bg-slate-950/60 border-r border-slate-800 p-3 space-y-1 overflow-y-auto shrink-0">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2 block mb-2">
              Tables
            </span>
            {schema.tables.map(t => {
              const isSelected = t.name === selectedTable?.name;
              return (
                <button
                  key={t.name}
                  onClick={() => setSelectedTableName(t.name)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-left transition ${
                    isSelected
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <TableIcon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{t.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {t.rowCount ? `${t.rowCount} rows` : ''}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Table Details Area */}
          {selectedTable && (
            <div className="flex-1 flex flex-col p-5 overflow-y-auto space-y-4">
              
              {/* Table Info Header */}
              <div className="flex items-start justify-between flex-wrap gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h4 className="text-base font-bold text-slate-100 font-mono">
                    public.{selectedTable.name}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedTable.description || 'PostgreSQL database table'}
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
                  <button
                    onClick={() => setActiveTab('columns')}
                    className={`px-3 py-1 rounded font-medium transition ${
                      activeTab === 'columns' ? 'bg-indigo-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    Columns ({selectedTable.columns.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('sample')}
                    className={`px-3 py-1 rounded font-medium transition ${
                      activeTab === 'sample' ? 'bg-indigo-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    Sample Data
                  </button>
                </div>
              </div>

              {/* Columns View */}
              {activeTab === 'columns' && (
                <div className="rounded-xl border border-slate-800 overflow-hidden bg-slate-950/80">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] font-semibold border-b border-slate-800">
                      <tr>
                        <th className="p-3">Column</th>
                        <th className="p-3">Data Type</th>
                        <th className="p-3">Keys / Constraints</th>
                        <th className="p-3">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {selectedTable.columns.map(c => (
                        <tr key={c.name} className="hover:bg-slate-900/50 transition">
                          <td className="p-3 text-slate-100 font-bold">
                            {c.name}
                          </td>
                          <td className="p-3 text-cyan-400 font-semibold">
                            {c.type}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-1.5">
                              {c.isPrimaryKey && (
                                <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                  <Key className="h-3 w-3" /> PK
                                </span>
                              )}
                              {c.isForeignKey && (
                                <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                  <Link2 className="h-3 w-3" /> FK ({c.references})
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 text-slate-400 font-sans text-xs">
                            {c.description || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Sample Data Preview */}
              {activeTab === 'sample' && (
                <div className="rounded-xl border border-slate-800 overflow-x-auto bg-slate-950/80">
                  {(!selectedTable.sampleData || selectedTable.sampleData.length === 0) ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No sample preview available for this table.
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                        <tr>
                          {selectedTable.columns.map(c => (
                            <th key={c.name} className="p-3 whitespace-nowrap">{c.name}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {selectedTable.sampleData.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-900/50">
                            {selectedTable.columns.map(c => (
                              <td key={c.name} className="p-3 whitespace-nowrap text-slate-200">
                                {String(row[c.name] ?? '')}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
