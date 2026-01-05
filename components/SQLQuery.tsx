'use client';

import { useState, forwardRef, useImperativeHandle } from 'react';
import { Play, AlertCircle, Clock } from 'lucide-react';
import { executeQuery, QueryResult } from '@/lib/sqlEngine';

interface SQLQueryProps {
  onQueryResult: (result: QueryResult) => void;
}

const SAMPLE_QUERIES = [
  'SELECT * FROM tablename LIMIT 100',
  'SELECT COUNT(*) as total FROM tablename',
  'SELECT * FROM tablename WHERE rowid <= 10',
];

const SQLQuery = forwardRef(({ onQueryResult }: SQLQueryProps, ref) => {
  useImperativeHandle(ref, () => ({
    runTestQuery: async () => {
      setQuery('SELECT product, category, SUM(final_price) as revenue FROM tablename GROUP BY product, category ORDER BY revenue DESC LIMIT 10');
      await new Promise(resolve => setTimeout(resolve, 500));
      await handleExecuteQuery();
    },
    reset: () => {
      setError(null);
      setExecutionTime(null);
    }
  }));
  const [query, setQuery] = useState('SELECT * FROM tablename LIMIT 100');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [executionTime, setExecutionTime] = useState<number | null>(null);

  const handleExecuteQuery = async () => {
    if (!query.trim()) {
      setError('Please enter a SQL query');
      return;
    }

    setLoading(true);
    setError(null);
    setExecutionTime(null);

    const startTime = performance.now();

    try {
      const result = await executeQuery(query);
      const endTime = performance.now();
      setExecutionTime(endTime - startTime);

      onQueryResult(result);
    } catch (err: any) {
      setError(err.message || 'Failed to execute query');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleExecuteQuery();
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          SQL Query
        </label>
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter your SQL query here..."
          rows={6}
          className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-mono text-sm"
        />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Press Cmd/Ctrl + Enter to execute
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="text-sm text-slate-600 dark:text-slate-400 self-center">
          Quick queries:
        </span>
        {SAMPLE_QUERIES.map((sampleQuery, index) => (
          <button
            key={index}
            onClick={() => setQuery(sampleQuery)}
            className="px-3 py-1 text-xs bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-md hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
          >
            {sampleQuery.length > 40 ? sampleQuery.substring(0, 40) + '...' : sampleQuery}
          </button>
        ))}
      </div>

      <button
        onClick={handleExecuteQuery}
        disabled={loading || !query.trim()}
        className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg font-medium"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
            Executing...
          </>
        ) : (
          <>
            <Play size={20} />
            Execute Query
          </>
        )}
      </button>

      {executionTime !== null && (
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Clock size={16} />
          Query executed in {executionTime.toFixed(2)}ms
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="text-red-600 dark:text-red-400 flex-shrink-0" size={20} />
          <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
        </div>
      )}
    </div>
  );
});

SQLQuery.displayName = 'SQLQuery';

export default SQLQuery;
