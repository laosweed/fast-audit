'use client';

import React, { useCallback } from 'react';

interface FileUploadProps {
    onFileSelect: (file: File) => void;
    isLoading?: boolean;
}

export default function FileUpload({ onFileSelect, isLoading }: FileUploadProps) {
    const [isDragOver, setIsDragOver] = React.useState(false);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
                onFileSelect(file);
            } else {
                alert('Please upload an Excel file (.xlsx or .xls)');
            }
        }
    }, [onFileSelect]);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            onFileSelect(files[0]);
        }
    }, [onFileSelect]);

    return (
        <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
        relative flex flex-col items-center justify-center
        w-full h-48 px-6 py-8
        border-2 border-dashed rounded-2xl
        transition-all duration-300 ease-out
        cursor-pointer group
        ${isDragOver
                    ? 'border-cyan-400 bg-cyan-500/10 scale-[1.02]'
                    : 'border-zinc-700 bg-zinc-900/50 hover:border-cyan-500/50 hover:bg-zinc-800/50'
                }
        ${isLoading ? 'pointer-events-none opacity-60' : ''}
      `}
        >
            {/* Glow effect */}
            <div className={`
        absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300
        ${isDragOver ? 'opacity-100' : 'group-hover:opacity-50'}
        bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-purple-500/20
        blur-xl -z-10
      `} />

            {isLoading ? (
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                    <p className="text-zinc-400 text-sm">Processing file...</p>
                </div>
            ) : (
                <>
                    {/* Icon */}
                    <div className={`
            p-4 rounded-2xl mb-4 transition-all duration-300
            ${isDragOver
                            ? 'bg-cyan-500/20 scale-110'
                            : 'bg-zinc-800 group-hover:bg-zinc-700'
                        }
          `}>
                        <svg
                            className={`w-8 h-8 transition-colors duration-300 ${isDragOver ? 'text-cyan-400' : 'text-zinc-400 group-hover:text-cyan-400'}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                    </div>

                    <p className="text-zinc-300 font-medium mb-1">
                        {isDragOver ? 'Drop your file here' : 'Drag & drop your Excel file'}
                    </p>
                    <p className="text-zinc-500 text-sm mb-3">or</p>

                    <label className="relative">
                        <input
                            type="file"
                            accept=".xlsx,.xls"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <span className="
              px-5 py-2.5 rounded-xl text-sm font-medium
              bg-gradient-to-r from-cyan-500 to-indigo-500
              text-white shadow-lg shadow-cyan-500/25
              hover:shadow-cyan-500/40 hover:scale-105
              transition-all duration-300
            ">
                            Browse Files
                        </span>
                    </label>

                    <p className="text-zinc-600 text-xs mt-4">Supports .xlsx and .xls files</p>
                </>
            )}
        </div>
    );
}
