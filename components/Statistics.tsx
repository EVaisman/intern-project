'use client';

import { QueryResult } from '@/lib/sqlEngine';
import { TrendingUp, Hash, BarChart2, Percent } from 'lucide-react';

interface StatisticsProps {
  result: QueryResult;
}

interface ColumnStats {
  name: string;
  count: number;
  nullCount: number;
  uniqueCount: number;
  type: 'numeric' | 'text' | 'mixed';
  min?: number;
  max?: number;
  avg?: number;
  median?: number;
}

export default function Statistics({ result }: StatisticsProps) {
  const { columns, values } = result;

  if (columns.length === 0 || values.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 dark:text-slate-400">
        <p>No data available for statistics</p>
      </div>
    );
  }

  const calculateStats = (): ColumnStats[] => {
    return columns.map((column, colIndex) => {
      const columnValues = values.map(row => row[colIndex]);
      const nonNullValues = columnValues.filter(v => v !== null && v !== '');

      const nullCount = columnValues.length - nonNullValues.length;
      const uniqueValues = new Set(nonNullValues);
      const uniqueCount = uniqueValues.size;

      const numericValues = nonNullValues
        .map(v => parseFloat(String(v)))
        .filter(v => !isNaN(v));

      const isNumeric = numericValues.length > nonNullValues.length * 0.8;

      let stats: ColumnStats = {
        name: column,
        count: columnValues.length,
        nullCount,
        uniqueCount,
        type: isNumeric ? 'numeric' : 'text'
      };

      if (isNumeric && numericValues.length > 0) {
        const sorted = [...numericValues].sort((a, b) => a - b);
        stats.min = sorted[0];
        stats.max = sorted[sorted.length - 1];
        stats.avg = numericValues.reduce((a, b) => a + b, 0) / numericValues.length;
        stats.median = sorted[Math.floor(sorted.length / 2)];
      }

      return stats;
    });
  };

  const stats = calculateStats();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
          <div className="flex items-center gap-2 mb-2">
            <Hash className="text-blue-600 dark:text-blue-400" size={20} />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Total Rows
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {values.length.toLocaleString()}
          </p>
        </div>

        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
          <div className="flex items-center gap-2 mb-2">
            <BarChart2 className="text-purple-600 dark:text-purple-400" size={20} />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Total Columns
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {columns.length}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          Column Statistics
        </h3>

        <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-hide">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-700"
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-slate-800 dark:text-slate-200">
                  {stat.name}
                </h4>
                <span className="text-xs px-2 py-1 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 rounded">
                  {stat.type}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Unique:</span>
                  <span className="ml-2 font-medium text-slate-800 dark:text-slate-200">
                    {stat.uniqueCount.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-600 dark:text-slate-400">Null:</span>
                  <span className="ml-2 font-medium text-slate-800 dark:text-slate-200">
                    {stat.nullCount.toLocaleString()}
                  </span>
                </div>

                {stat.type === 'numeric' && (
                  <>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">Min:</span>
                      <span className="ml-2 font-medium text-slate-800 dark:text-slate-200">
                        {stat.min?.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">Max:</span>
                      <span className="ml-2 font-medium text-slate-800 dark:text-slate-200">
                        {stat.max?.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">Avg:</span>
                      <span className="ml-2 font-medium text-slate-800 dark:text-slate-200">
                        {stat.avg?.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">Median:</span>
                      <span className="ml-2 font-medium text-slate-800 dark:text-slate-200">
                        {stat.median?.toFixed(2)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
