'use client';

import React, { useState, useCallback } from 'react';
import * as XLSX from 'xlsx';
import FileUpload from '@/components/FileUpload';
import DataTable, { SheetData } from '@/components/DataTable';
import ColumnMatcher from '@/components/ColumnMatcher';
import MatchResults, { MatchResult } from '@/components/MatchResults';

interface FileData {
  name: string;
  data: SheetData;
  workbook: XLSX.WorkBook;
}

type Step = 'upload1' | 'upload2' | 'match' | 'results';

export default function Home() {
  const [step, setStep] = useState<Step>('upload1');
  const [isLoading, setIsLoading] = useState(false);
  const [file1, setFile1] = useState<FileData | null>(null);
  const [file2, setFile2] = useState<FileData | null>(null);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [matchCols, setMatchCols] = useState<{ col1: number; col2: number } | null>(null);

  const parseFile = useCallback(async (file: File): Promise<FileData> => {
    const arrayBuffer = await file.arrayBuffer();
    const wb = XLSX.read(arrayBuffer, { type: 'array' });
    const sheetName = wb.SheetNames[0];
    const worksheet = wb.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(worksheet, {
      header: 1,
      defval: null,
      raw: false
    }) as (string | number | boolean | null)[][];

    const headers = (jsonData[0] || []).map(h => String(h ?? ''));
    const rows = jsonData.slice(1);

    return {
      name: file.name,
      data: { name: sheetName, headers, rows },
      workbook: wb
    };
  }, []);

  const handleFile1Select = useCallback(async (file: File) => {
    setIsLoading(true);
    try {
      const fileData = await parseFile(file);
      setFile1(fileData);
      setStep('upload2');
    } catch (error) {
      console.error('Error parsing file:', error);
      alert('Error parsing the Excel file. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [parseFile]);

  const handleFile2Select = useCallback(async (file: File) => {
    setIsLoading(true);
    try {
      const fileData = await parseFile(file);
      setFile2(fileData);
      setStep('match');
    } catch (error) {
      console.error('Error parsing file:', error);
      alert('Error parsing the Excel file. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [parseFile]);

  const handleMatch = useCallback((col1Index: number, col2Index: number) => {
    if (!file1 || !file2) return;

    setMatchCols({ col1: col1Index, col2: col2Index });

    // Create lookup from file2
    const file2Map = new Map<string, (string | number | boolean | null)[]>();
    const file2Used = new Set<number>();

    file2.data.rows.forEach((row, idx) => {
      const key = String(row[col2Index] ?? '').trim().toLowerCase();
      if (key && !file2Map.has(key)) {
        file2Map.set(key, row);
        file2Used.add(idx);
      }
    });

    const matched: MatchResult['matched'] = [];
    const unmatchedFile1: MatchResult['unmatchedFile1'] = [];
    const matchedFile2Keys = new Set<string>();

    // Match file1 rows against file2
    file1.data.rows.forEach((row) => {
      const key = String(row[col1Index] ?? '').trim().toLowerCase();
      const file2Row = file2Map.get(key);

      if (file2Row) {
        matched.push({
          key: String(row[col1Index] ?? ''),
          file1Row: row,
          file2Row: file2Row
        });
        matchedFile2Keys.add(key);
      } else {
        unmatchedFile1.push(row);
      }
    });

    // Find unmatched file2 rows
    const unmatchedFile2 = file2.data.rows.filter((row) => {
      const key = String(row[col2Index] ?? '').trim().toLowerCase();
      return !matchedFile2Keys.has(key);
    });

    setMatchResult({ matched, unmatchedFile1, unmatchedFile2 });
    setStep('results');
  }, [file1, file2]);

  const handleReset = useCallback(() => {
    setFile1(null);
    setFile2(null);
    setMatchResult(null);
    setMatchCols(null);
    setStep('upload1');
  }, []);

  const handleBack = useCallback(() => {
    if (step === 'upload2') {
      setFile1(null);
      setStep('upload1');
    } else if (step === 'match') {
      setFile2(null);
      setStep('upload2');
    } else if (step === 'results') {
      setMatchResult(null);
      setMatchCols(null);
      setStep('match');
    }
  }, [step]);

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-cyan-950/20 via-zinc-950 to-indigo-950/20 pointer-events-none" />
      <div className="fixed inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '64px 64px'
        }}
      />

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 shadow-lg shadow-cyan-500/25">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent mb-2">
            Fast Audit
          </h1>
          <p className="text-zinc-500 text-lg">
            Upload, compare, and match data between Excel files
          </p>
        </header>

        {/* Progress Steps */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2">
            {[
              { id: 'upload1', label: 'File 1' },
              { id: 'upload2', label: 'File 2' },
              { id: 'match', label: 'Match' },
              { id: 'results', label: 'Results' }
            ].map((s, idx) => (
              <React.Fragment key={s.id}>
                {idx > 0 && (
                  <div className={`w-8 h-px ${getStepIndex(step) >= idx ? 'bg-cyan-500' : 'bg-zinc-700'
                    }`} />
                )}
                <div className={`
                  flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium
                  transition-all duration-300
                  ${step === s.id
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    : getStepIndex(step) > idx
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-zinc-800 text-zinc-500'
                  }
                `}>
                  {getStepIndex(step) > idx ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span className="w-4 h-4 flex items-center justify-center text-xs">
                      {idx + 1}
                    </span>
                  )}
                  {s.label}
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Navigation */}
        {step !== 'upload1' && (
          <div className="flex justify-between mb-6">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 bg-zinc-800 hover:bg-zinc-700 hover:text-white transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-zinc-400 bg-zinc-800 hover:bg-zinc-700 hover:text-white transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Start Over
            </button>
          </div>
        )}

        {/* Step Content */}
        <div className="space-y-6">
          {/* Step 1: Upload File 1 */}
          {step === 'upload1' && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-sm">1</span>
                Upload First File
              </h2>
              <FileUpload onFileSelect={handleFile1Select} isLoading={isLoading} />
            </div>
          )}

          {/* Step 2: Upload File 2 */}
          {step === 'upload2' && file1 && (
            <div className="space-y-6">
              {/* File 1 preview */}
              <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-cyan-500/20">
                      <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-white font-medium">File 1: {file1.name}</p>
                      <p className="text-zinc-500 text-sm">{file1.data.rows.length} rows, {file1.data.headers.length} columns</p>
                    </div>
                  </div>
                </div>
              </div>

              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-sm">2</span>
                Upload Second File
              </h2>
              <FileUpload onFileSelect={handleFile2Select} isLoading={isLoading} />
            </div>
          )}

          {/* Step 3: Match Columns */}
          {step === 'match' && file1 && file2 && (
            <div className="space-y-6">
              {/* File summaries */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-cyan-500/20">
                      <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-cyan-400 font-medium">{file1.name}</p>
                      <p className="text-zinc-500 text-sm">{file1.data.rows.length} rows</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-indigo-500/30 bg-indigo-500/5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-indigo-500/20">
                      <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-indigo-400 font-medium">{file2.name}</p>
                      <p className="text-zinc-500 text-sm">{file2.data.rows.length} rows</p>
                    </div>
                  </div>
                </div>
              </div>

              <ColumnMatcher
                file1={{ name: file1.name, data: file1.data }}
                file2={{ name: file2.name, data: file2.data }}
                onMatch={handleMatch}
              />
            </div>
          )}

          {/* Step 4: Results */}
          {step === 'results' && matchResult && file1 && file2 && matchCols && (
            <MatchResults
              results={matchResult}
              file1={{ name: file1.name, data: file1.data }}
              file2={{ name: file2.name, data: file2.data }}
              matchCol1={matchCols.col1}
              matchCol2={matchCols.col2}
            />
          )}
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-zinc-600 text-sm">
          <p>Fast Audit • Built with Next.js</p>
        </footer>
      </main>
    </div>
  );
}

function getStepIndex(step: Step): number {
  const steps: Step[] = ['upload1', 'upload2', 'match', 'results'];
  return steps.indexOf(step);
}
