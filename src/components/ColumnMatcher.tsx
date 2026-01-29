'use client';

import React from 'react';
import { SheetData } from './DataTable';

interface ColumnMatcherProps {
    file1: { name: string; data: SheetData };
    file2: { name: string; data: SheetData };
    onMatch: (col1Index: number, col2Index: number) => void;
}

export default function ColumnMatcher({ file1, file2, onMatch }: ColumnMatcherProps) {
    const [selectedCol1, setSelectedCol1] = React.useState<number>(-1);
    const [selectedCol2, setSelectedCol2] = React.useState<number>(-1);

    const handleMatch = () => {
        if (selectedCol1 >= 0 && selectedCol2 >= 0) {
            onMatch(selectedCol1, selectedCol2);
        }
    };

    return (
        <div className="
      p-6 rounded-2xl border border-zinc-800 
      bg-zinc-900/50 backdrop-blur-sm
    ">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
                Select Matching Columns
            </h3>
            <p className="text-zinc-500 text-sm mb-6">
                Choose a column from each file to match rows. Rows with the same value in the selected columns will be matched together.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* File 1 Column Selector */}
                <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">
                        File 1: <span className="text-cyan-400">{file1.name}</span>
                    </label>
                    <select
                        value={selectedCol1}
                        onChange={(e) => setSelectedCol1(Number(e.target.value))}
                        className="
              w-full px-4 py-3 rounded-xl
              bg-zinc-800 border border-zinc-700
              text-white text-sm
              focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500
              transition-colors duration-200
              cursor-pointer
            "
                    >
                        <option value={-1}>Select a column...</option>
                        {file1.data.headers.map((header, idx) => (
                            <option key={idx} value={idx}>
                                {header || `Column ${idx + 1}`}
                            </option>
                        ))}
                    </select>

                    {/* Preview values */}
                    {selectedCol1 >= 0 && (
                        <div className="mt-3 p-3 rounded-lg bg-zinc-800/50 border border-zinc-700/50">
                            <p className="text-xs text-zinc-500 mb-2">Sample values:</p>
                            <div className="flex flex-wrap gap-1">
                                {file1.data.rows.slice(0, 5).map((row, idx) => (
                                    <span key={idx} className="px-2 py-1 rounded bg-zinc-700 text-xs text-zinc-300">
                                        {String(row[selectedCol1] ?? '—').slice(0, 20)}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* File 2 Column Selector */}
                <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">
                        File 2: <span className="text-indigo-400">{file2.name}</span>
                    </label>
                    <select
                        value={selectedCol2}
                        onChange={(e) => setSelectedCol2(Number(e.target.value))}
                        className="
              w-full px-4 py-3 rounded-xl
              bg-zinc-800 border border-zinc-700
              text-white text-sm
              focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500
              transition-colors duration-200
              cursor-pointer
            "
                    >
                        <option value={-1}>Select a column...</option>
                        {file2.data.headers.map((header, idx) => (
                            <option key={idx} value={idx}>
                                {header || `Column ${idx + 1}`}
                            </option>
                        ))}
                    </select>

                    {/* Preview values */}
                    {selectedCol2 >= 0 && (
                        <div className="mt-3 p-3 rounded-lg bg-zinc-800/50 border border-zinc-700/50">
                            <p className="text-xs text-zinc-500 mb-2">Sample values:</p>
                            <div className="flex flex-wrap gap-1">
                                {file2.data.rows.slice(0, 5).map((row, idx) => (
                                    <span key={idx} className="px-2 py-1 rounded bg-zinc-700 text-xs text-zinc-300">
                                        {String(row[selectedCol2] ?? '—').slice(0, 20)}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Match Button */}
            <div className="mt-6 flex justify-center">
                <button
                    onClick={handleMatch}
                    disabled={selectedCol1 < 0 || selectedCol2 < 0}
                    className={`
            flex items-center gap-2 px-8 py-3 rounded-xl
            text-sm font-semibold transition-all duration-300
            ${selectedCol1 >= 0 && selectedCol2 >= 0
                            ? 'bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-105'
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                        }
          `}
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    Match Data
                </button>
            </div>
        </div>
    );
}
