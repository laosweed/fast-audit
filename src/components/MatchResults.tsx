'use client';

import React from 'react';
import { SheetData } from './DataTable';
import ApprovalRecordsCell, { isApprovalRecordsFormat } from './ApprovalRecordsCell';

export interface MatchResult {
    matched: {
        key: string;
        file1Row: (string | number | boolean | null)[];
        file2Row: (string | number | boolean | null)[];
    }[];
    unmatchedFile1: (string | number | boolean | null)[][];
    unmatchedFile2: (string | number | boolean | null)[][];
}

interface MatchResultsProps {
    results: MatchResult;
    file1: { name: string; data: SheetData };
    file2: { name: string; data: SheetData };
    matchCol1: number;
    matchCol2: number;
}

export default function MatchResults({
    results,
    file1,
    file2,
    matchCol1,
    matchCol2
}: MatchResultsProps) {
    const [activeTab, setActiveTab] = React.useState<'matched' | 'unmatched1' | 'unmatched2'>('matched');

    const tabs = [
        {
            id: 'matched' as const,
            label: 'Matched',
            count: results.matched.length,
            color: 'emerald'
        },
        {
            id: 'unmatched1' as const,
            label: `Only in ${file1.name}`,
            count: results.unmatchedFile1.length,
            color: 'amber'
        },
        {
            id: 'unmatched2' as const,
            label: `Only in ${file2.name}`,
            count: results.unmatchedFile2.length,
            color: 'rose'
        },
    ];

    return (
        <div className="w-full">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-emerald-500/20">
                            <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-emerald-400">{results.matched.length}</p>
                            <p className="text-sm text-zinc-500">Matched Rows</p>
                        </div>
                    </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-amber-500/20">
                            <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-amber-400">{results.unmatchedFile1.length}</p>
                            <p className="text-sm text-zinc-500">Only in File 1</p>
                        </div>
                    </div>
                </div>

                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-rose-500/20">
                            <svg className="w-5 h-5 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-rose-400">{results.unmatchedFile2.length}</p>
                            <p className="text-sm text-zinc-500">Only in File 2</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`
              flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
              whitespace-nowrap transition-all duration-200
              ${activeTab === tab.id
                                ? `bg-${tab.color}-500/20 text-${tab.color}-400 border border-${tab.color}-500/30`
                                : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                            }
            `}
                        style={{
                            backgroundColor: activeTab === tab.id
                                ? tab.color === 'emerald' ? 'rgba(16, 185, 129, 0.2)'
                                    : tab.color === 'amber' ? 'rgba(245, 158, 11, 0.2)'
                                        : 'rgba(244, 63, 94, 0.2)'
                                : undefined,
                            color: activeTab === tab.id
                                ? tab.color === 'emerald' ? '#34d399'
                                    : tab.color === 'amber' ? '#fbbf24'
                                        : '#fb7185'
                                : undefined,
                            borderColor: activeTab === tab.id
                                ? tab.color === 'emerald' ? 'rgba(16, 185, 129, 0.3)'
                                    : tab.color === 'amber' ? 'rgba(245, 158, 11, 0.3)'
                                        : 'rgba(244, 63, 94, 0.3)'
                                : 'transparent',
                            borderWidth: activeTab === tab.id ? '1px' : undefined
                        }}
                    >
                        {tab.label}
                        <span className={`
              px-2 py-0.5 rounded-full text-xs
              ${activeTab === tab.id ? 'bg-white/10' : 'bg-zinc-700'}
            `}>
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* Table Container */}
            <div className="
        relative rounded-2xl overflow-hidden
        border border-zinc-800
        bg-zinc-900/50 backdrop-blur-sm
      ">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

                <div className="overflow-auto max-h-[500px] custom-scrollbar">
                    {activeTab === 'matched' && (
                        <table className="w-full border-collapse min-w-max">
                            <thead className="sticky top-0 z-10">
                                <tr className="bg-zinc-900/95 backdrop-blur-sm">
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-800">#</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-emerald-400 border-b border-zinc-800">Match Key</th>
                                    {file1.data.headers.map((h, i) => (
                                        <th key={`f1-${i}`} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider border-b border-zinc-800 ${i === matchCol1 ? 'text-cyan-400' : 'text-cyan-400/60'}`}>
                                            [F1] {h || `Col ${i + 1}`}
                                        </th>
                                    ))}
                                    {file2.data.headers.map((h, i) => (
                                        <th key={`f2-${i}`} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider border-b border-zinc-800 ${i === matchCol2 ? 'text-indigo-400' : 'text-indigo-400/60'}`}>
                                            [F2] {h || `Col ${i + 1}`}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {results.matched.map((match, idx) => (
                                    <tr key={idx} className="group hover:bg-white/[0.03] border-b border-zinc-800/50">
                                        <td className="px-4 py-3 text-sm text-zinc-600 font-mono">{idx + 1}</td>
                                        <td className="px-4 py-3 text-sm text-emerald-400 font-medium">{match.key}</td>
                                        {match.file1Row.map((cell, i) => (
                                            <td key={`f1-${i}`} className="px-4 py-3 text-sm text-zinc-300 whitespace-nowrap max-w-[200px] truncate">
                                                {isApprovalRecordsFormat(String(cell)) ? (
                                                    <ApprovalRecordsCell value={String(cell)} />
                                                ) : (
                                                    formatCell(cell)
                                                )}
                                            </td>
                                        ))}
                                        {match.file2Row.map((cell, i) => (
                                            <td key={`f2-${i}`} className="px-4 py-3 text-sm text-zinc-300 whitespace-nowrap max-w-[200px] truncate">
                                                {isApprovalRecordsFormat(String(cell)) ? (
                                                    <ApprovalRecordsCell value={String(cell)} />
                                                ) : (
                                                    formatCell(cell)
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'unmatched1' && (
                        <table className="w-full border-collapse min-w-max">
                            <thead className="sticky top-0 z-10">
                                <tr className="bg-zinc-900/95 backdrop-blur-sm">
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-800">#</th>
                                    {file1.data.headers.map((h, i) => (
                                        <th key={i} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider border-b border-zinc-800 ${i === matchCol1 ? 'text-amber-400' : 'text-zinc-400'}`}>
                                            {h || `Column ${i + 1}`}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {results.unmatchedFile1.map((row, idx) => (
                                    <tr key={idx} className="group hover:bg-white/[0.03] border-b border-zinc-800/50">
                                        <td className="px-4 py-3 text-sm text-zinc-600 font-mono">{idx + 1}</td>
                                        {row.map((cell, i) => (
                                            <td key={i} className={`px-4 py-3 text-sm whitespace-nowrap max-w-[200px] truncate ${i === matchCol1 ? 'text-amber-400' : 'text-zinc-300'}`}>
                                                {isApprovalRecordsFormat(String(cell)) ? (
                                                    <ApprovalRecordsCell value={String(cell)} />
                                                ) : (
                                                    formatCell(cell)
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'unmatched2' && (
                        <table className="w-full border-collapse min-w-max">
                            <thead className="sticky top-0 z-10">
                                <tr className="bg-zinc-900/95 backdrop-blur-sm">
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-800">#</th>
                                    {file2.data.headers.map((h, i) => (
                                        <th key={i} className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider border-b border-zinc-800 ${i === matchCol2 ? 'text-rose-400' : 'text-zinc-400'}`}>
                                            {h || `Column ${i + 1}`}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {results.unmatchedFile2.map((row, idx) => (
                                    <tr key={idx} className="group hover:bg-white/[0.03] border-b border-zinc-800/50">
                                        <td className="px-4 py-3 text-sm text-zinc-600 font-mono">{idx + 1}</td>
                                        {row.map((cell, i) => (
                                            <td key={i} className={`px-4 py-3 text-sm whitespace-nowrap max-w-[200px] truncate ${i === matchCol2 ? 'text-rose-400' : 'text-zinc-300'}`}>
                                                {isApprovalRecordsFormat(String(cell)) ? (
                                                    <ApprovalRecordsCell value={String(cell)} />
                                                ) : (
                                                    formatCell(cell)
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {/* Empty states */}
                    {activeTab === 'matched' && results.matched.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
                            <svg className="w-12 h-12 mb-3 text-zinc-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p>No matching rows found</p>
                        </div>
                    )}
                    {activeTab === 'unmatched1' && results.unmatchedFile1.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
                            <svg className="w-12 h-12 mb-3 text-emerald-500/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p>All rows from File 1 were matched!</p>
                        </div>
                    )}
                    {activeTab === 'unmatched2' && results.unmatchedFile2.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
                            <svg className="w-12 h-12 mb-3 text-emerald-500/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p>All rows from File 2 were matched!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function formatCell(value: string | number | boolean | null): string {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'number') {
        if (Number.isInteger(value)) return value.toLocaleString();
        return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
    }
    return String(value);
}
