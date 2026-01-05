'use client';

import { useState, useRef } from 'react';
import { Upload, Database, BarChart3, PlayCircle } from 'lucide-react';
import CSVUpload from '@/components/CSVUpload';
import SQLQuery from '@/components/SQLQuery';
import Results from '@/components/Results';
import Statistics from '@/components/Statistics';
import Visualization from '@/components/Visualization';
import { QueryResult } from '@/lib/sqlEngine';

export default function Home() {
  const [dataLoaded, setDataLoaded] = useState(false);
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [isRunningTest, setIsRunningTest] = useState(false);
  const csvUploadRef = useRef<any>(null);
  const sqlQueryRef = useRef<any>(null);

  const handleDataLoaded = () => {
    setDataLoaded(true);
    setQueryResult(null); // Clear old query results when new data is loaded
    // Reset SQLQuery component state
    if (sqlQueryRef.current?.reset) {
      sqlQueryRef.current.reset();
    }
  };

  const handleQueryResult = (result: QueryResult) => {
    setQueryResult(result);
  };

  const runEndToEndTest = async () => {
    setIsRunningTest(true);
    setQueryResult(null);
    try {
      if (!csvUploadRef.current?.loadSampleData) {
        throw new Error('CSV upload component not ready');
      }
      
      await csvUploadRef.current.loadSampleData();

      // Wait for data to be fully loaded and database initialized
      await new Promise(resolve => setTimeout(resolve, 1500));

      if (!sqlQueryRef.current?.runTestQuery) {
        throw new Error('SQL query component not ready');
      }
      
      await sqlQueryRef.current.runTestQuery();
    } catch (error: any) {
      console.error('Test failed:', error);
      alert(`Test failed: ${error?.message || 'Unknown error'}. Check the console for details.`);
    } finally {
      setIsRunningTest(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-slate-800 dark:text-slate-100 mb-4">
            CSV SQL Analyzer
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Upload CSV files up to 1GB, execute SQL queries, and visualize your data with interactive charts and statistics
          </p>
        </header>

        <div className="mb-8 flex justify-end">
          <button
            onClick={runEndToEndTest}
            disabled={isRunningTest}
            className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
          >
            <PlayCircle size={20} />
            {isRunningTest ? 'Running Test...' : 'Run End-to-End Test'}
          </button>
        </div>

        <div className="grid gap-8">
          <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3 mb-6">
              <Upload className="text-blue-600 dark:text-blue-400" size={28} />
              <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
                Upload CSV File
              </h2>
            </div>
            <CSVUpload ref={csvUploadRef} onDataLoaded={handleDataLoaded} />
          </section>

          {dataLoaded && (
            <>
              <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-6">
                  <Database className="text-green-600 dark:text-green-400" size={28} />
                  <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
                    SQL Query
                  </h2>
                </div>
                <SQLQuery ref={sqlQueryRef} onQueryResult={handleQueryResult} />
              </section>

              {queryResult && (
                <>
                  <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3 mb-6">
                      <BarChart3 className="text-purple-600 dark:text-purple-400" size={28} />
                      <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
                        Query Results
                      </h2>
                    </div>
                    <Results result={queryResult} />
                  </section>

                  <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 border border-slate-200 dark:border-slate-700">
                    <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-6">
                      Summary Statistics
                    </h2>
                    <Statistics result={queryResult} />
                  </section>

                  <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 border border-slate-200 dark:border-slate-700">
                    <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-6">
                      Column Distributions
                    </h2>
                    <Visualization result={queryResult} />
                  </section>
                </>
              )}
            </>
          )}
        </div>

        <footer className="mt-16 text-center text-slate-600 dark:text-slate-400">
          <p>Built with Next.js, SQL.js, and Recharts</p>
          <p className="text-sm mt-2">Handles CSV files up to 1GB with streaming and efficient memory management</p>
        </footer>
      </div>
    </div>
  );
}
