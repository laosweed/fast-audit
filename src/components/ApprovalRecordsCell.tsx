'use client';

import React from 'react';

interface ApprovalRecord {
    name: string;
    action: string;
    comment: string;
    datetime: string;
}

interface ApprovalRecordsCellProps {
    value: string;
}

export default function ApprovalRecordsCell({ value }: ApprovalRecordsCellProps) {
    const [isExpanded, setIsExpanded] = React.useState(false);

    // Parse approval records format: Name|Action|Comment|Datetime separated by ;
    const records = React.useMemo(() => {
        if (!value || typeof value !== 'string') return [];

        const parts = value.split(';').filter(p => p.trim());
        return parts.map(part => {
            const segments = part.split('|');
            return {
                name: segments[0]?.trim() || '',
                action: segments[1]?.trim() || '',
                comment: segments[2]?.trim().replace(/^"|"$/g, '') || '',
                datetime: segments[3]?.trim() || segments[segments.length - 1]?.match(/\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/)?.[0] || ''
            } as ApprovalRecord;
        }).filter(r => r.name);
    }, [value]);

    if (records.length === 0) {
        return <span className="text-zinc-500">—</span>;
    }

    const phaBossRecord = records.find(r => r.name.toLowerCase().includes('pha boss'));
    const displayLabel = phaBossRecord ? phaBossRecord.datetime : `${records.length} approvals`;

    return (
        <div className="relative">
            {/* Summary / Collapsed View */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center gap-2 text-left hover:bg-white/5 rounded-lg px-2 py-1 -mx-2 -my-1 transition-colors"
                title={phaBossRecord ? "Click to see all approvals" : "Click to view details"}
            >
                <span className={`font-medium ${phaBossRecord ? 'text-emerald-400' : 'text-cyan-400'}`}>
                    {displayLabel}
                </span>
                <svg
                    className={`w-4 h-4 text-zinc-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {/* Expanded View */}
            {isExpanded && (
                <div className="absolute z-50 top-full left-0 mt-2 w-[400px] max-h-[300px] overflow-auto
          bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl shadow-black/50
          custom-scrollbar"
                >
                    <div className="p-3 border-b border-zinc-800 sticky top-0 bg-zinc-900">
                        <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                            <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Approval Records
                        </h4>
                    </div>
                    <div className="p-2 space-y-2">
                        {records.map((record, idx) => (
                            <div
                                key={idx}
                                className="p-3 rounded-lg bg-zinc-800/50 border border-zinc-700/50"
                            >
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${record.action.toLowerCase().includes('approve')
                                            ? 'bg-emerald-400'
                                            : record.action.toLowerCase().includes('reject')
                                                ? 'bg-rose-400'
                                                : 'bg-amber-400'
                                            }`} />
                                        <span className="font-medium text-white text-sm">{record.name}</span>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${record.action.toLowerCase().includes('approve')
                                        ? 'bg-emerald-500/20 text-emerald-400'
                                        : record.action.toLowerCase().includes('reject')
                                            ? 'bg-rose-500/20 text-rose-400'
                                            : 'bg-amber-500/20 text-amber-400'
                                        }`}>
                                        {record.action}
                                    </span>
                                </div>

                                {record.comment && (
                                    <p className="text-zinc-400 text-xs mb-2 italic">"{record.comment}"</p>
                                )}

                                <div className="flex items-center gap-1.5 text-zinc-500 text-xs">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-cyan-400 font-mono">{record.datetime}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Backdrop to close */}
            {isExpanded && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsExpanded(false)}
                />
            )}
        </div>
    );
}

// Helper to check if a cell value looks like approval records
export function isApprovalRecordsFormat(value: string | number | boolean | null): boolean {
    if (typeof value !== 'string') return false;
    // Check if it contains the pattern: Name|Action|Date separated by ;
    return value.includes('|') && value.includes(';') && /\d{4}-\d{2}-\d{2}/.test(value);
}
