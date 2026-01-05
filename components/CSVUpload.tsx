'use client';

import { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import { Upload, File, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { parseCSV, validateCSV, formatFileSize, ParseProgress } from '@/lib/csvParser';
import { loadCSVData } from '@/lib/sqlEngine';

interface CSVUploadProps {
  onDataLoaded: () => void;
}

const CSVUpload = forwardRef(({ onDataLoaded }: CSVUploadProps, ref) => {
  useImperativeHandle(ref, () => ({
    loadSampleData: async () => {
      try {
        setError(null);
        setLoading(true);
        const response = await fetch('/sample-data-10mb.csv');
        if (!response.ok) {
          throw new Error(`Failed to fetch sample data: ${response.status} ${response.statusText}`);
        }
        const blob = await response.blob();
        const file = new (File as any)([blob], 'sample-data-10mb.csv', { type: 'text/csv' }) as File;
        setFile(file);
        await processFile(file);
      } catch (error: any) {
        const errorMessage = error?.message || 'Failed to load sample data';
        console.error('Failed to load sample data:', error);
        setError(errorMessage);
        setLoading(false);
        throw error;
      }
    }
  }));
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<ParseProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [rowCount, setRowCount] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const validation = validateCSV(selectedFile);
    if (!validation.valid) {
      setError(validation.error || 'Invalid file');
      return;
    }

    setFile(selectedFile);
    setError(null);
    setSuccess(false);
    await processFile(selectedFile);
  };

  const processFile = async (file: File) => {
    setLoading(true);
    setProgress(null);
    setError(null);

    try {
      const result = await parseCSV(file, (prog) => {
        setProgress(prog);
      });

      setRowCount(result.meta.rowCount);

      await loadCSVData(result.data, 'tablename');

      setSuccess(true);
      onDataLoaded();
    } catch (err: any) {
      setError(err.message || 'Failed to process CSV file');
      setSuccess(false);
    } finally {
      setLoading(false);
      setProgress(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && fileInputRef.current) {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(droppedFile);
      fileInputRef.current.files = dataTransfer.files;
      handleFileChange({ target: { files: dataTransfer.files } } as any);
    }
  };

  return (
    <div className="space-y-6">
      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-12 text-center hover:border-blue-500 dark:hover:border-blue-400 transition-colors cursor-pointer bg-slate-50 dark:bg-slate-900"
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="hidden"
          data-test-button
        />

        <Upload className="mx-auto mb-4 text-slate-400" size={48} />

        <p className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
          Drag and drop your CSV file here
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          or click to browse
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Supports files up to 1GB
        </p>
      </div>

      {file && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <File className="text-blue-600 dark:text-blue-400" size={24} />
            <div className="flex-1">
              <p className="font-medium text-slate-800 dark:text-slate-200">{file.name}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {formatFileSize(file.size)}
                {rowCount > 0 && ` • ${rowCount.toLocaleString()} rows`}
              </p>
            </div>
          </div>
        </div>
      )}

      {loading && progress && (
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Loader className="animate-spin text-blue-600" size={20} />
            <span className="text-sm text-slate-600 dark:text-slate-400">
              Processing... {Math.round(progress.percentage)}%
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="text-red-600 dark:text-red-400 flex-shrink-0" size={20} />
          <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-start gap-3">
          <CheckCircle className="text-green-600 dark:text-green-400 flex-shrink-0" size={20} />
          <div>
            <p className="text-sm font-medium text-green-800 dark:text-green-200">
              CSV loaded successfully!
            </p>
            <p className="text-xs text-green-700 dark:text-green-300 mt-1">
              {rowCount.toLocaleString()} rows loaded into table &quot;tablename&quot;
            </p>
          </div>
        </div>
      )}
    </div>
  );
});

CSVUpload.displayName = 'CSVUpload';

export default CSVUpload;
