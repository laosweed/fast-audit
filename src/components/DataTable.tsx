'use client';

import React from 'react';
import ApprovalRecordsCell, { isApprovalRecordsFormat } from './ApprovalRecordsCell';

export interface SheetData {
    name: string;
    headers: string[];
    rows: (string | number | boolean | null)[][];
}

interface DataTableProps {
    data: SheetData | null;
    fileName?: string;
}

export default function DataTable({ data, fileName }: DataTableProps) {
    if (!data) {
        return null;
    }

    // Detect which columns contain approval records format
    const approvalColumns = React.useMemo(() => {
        const detected = new Set<number>();
        // Check first 10 rows to detect approval record columns
        data.rows.slice(0, 10).forEach(row => {
            row.forEach((cell, idx) => {
                if (isApprovalRecordsFormat(cell)) {
                    detected.add(idx);
                }
            });
        });
        return detected;
    }, [data.rows]);

    return (
        <div className="w-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20">
                        <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-white">{fileName || 'Data Preview'}</h2>
                        <p className="text-sm text-zinc-500">
                            Sheet: <span className="text-zinc-400">{data.name}</span> •
                            <span className="ml-1">{data.rows.length} rows</span> •
                            <span className="ml-1">{data.headers.length} columns</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Table container */}
            <div className="
        relative rounded-2xl overflow-hidden
        border border-zinc-800
        bg-zinc-900/50 backdrop-blur-sm
      ">
                {/* Gradient overlay top */}
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

                <div className="overflow-auto max-h-[600px] custom-scrollbar">
                    <table className="w-full border-collapse min-w-max">
                        <thead className="sticky top-0 z-10">
                            <tr className="bg-zinc-900/95 backdrop-blur-sm">
                                {/* Row number header */}
                                <th className="
                  px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider
                  text-zinc-500 border-b border-zinc-800 bg-zinc-900/95
                  sticky left-0 z-20 min-w-[60px]
                ">
                                    #
                                </th>
                                {data.headers.map((header, index) => (
                                    <th
                                        key={index}
                                        className={`
                      px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider
                      border-b border-zinc-800 whitespace-nowrap
                      ${approvalColumns.has(index) ? 'text-emerald-400' : 'text-zinc-400'}
                    `}
                                    >
                                        {header || `Column ${index + 1}`}
                                        {approvalColumns.has(index) && (
                                            <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400">
                                                APPROVALS
                                            </span>
                                        )}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {data.rows.map((row, rowIndex) => (
                                <tr
                                    key={rowIndex}
                                    className="
                    group transition-colors duration-150
                    hover:bg-white/[0.03]
                    border-b border-zinc-800/50 last:border-0
                  "
                                >
                                    {/* Row number */}
                                    <td className="
                    px-4 py-3 text-sm text-zinc-600 font-mono
                    bg-zinc-900/50 sticky left-0
                    group-hover:bg-zinc-800/50
                  ">
                                        {rowIndex + 1}
                                    </td>
                                    {row.map((cell, cellIndex) => (
                                        <td
                                            key={cellIndex}
                                            className="px-4 py-3 text-sm text-zinc-300"
                                        >
                                            {approvalColumns.has(cellIndex) && isApprovalRecordsFormat(cell) ? (
                                                <ApprovalRecordsCell value={String(cell)} />
                                            ) : (
                                                <span
                                                    className="block whitespace-nowrap max-w-[400px] truncate"
                                                    title={String(cell ?? '')}
                                                >
                                                    {formatCell(cell)}
                                                </span>
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Empty state */}
                {data.rows.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
                        <svg className="w-12 h-12 mb-3 text-zinc-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p>No data found in this sheet</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function formatCell(value: string | number | boolean | null): string {
    if (value === null || value === undefined) {
        return '—';
    }
    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }
    if (typeof value === 'number') {
        if (Number.isInteger(value)) {
            return value.toLocaleString();
        }
        return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
    }
    return String(value);
}
