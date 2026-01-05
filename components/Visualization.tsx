'use client';

import { QueryResult } from '@/lib/sqlEngine';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Brush, Legend } from 'recharts';
import { useMemo, useState } from 'react';

interface VisualizationProps {
  result: QueryResult;
}

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#6366f1'];

// Custom bar shape for interactive highlighting
const CustomBarShape = (props: any) => {
  const { payload, selectedBar, fill, x, y, width, height, radius } = props;
  const isSelected = selectedBar === payload.name;
  const opacity = selectedBar && !isSelected ? 0.3 : 1;
  
  // Handle rounded corners - radius is [topLeft, topRight, bottomRight, bottomLeft]
  if (radius && (radius[0] > 0 || radius[1] > 0 || radius[2] > 0 || radius[3] > 0)) {
    const [topLeft, topRight, bottomRight, bottomLeft] = radius;
    const path = `
      M ${x + topLeft},${y}
      L ${x + width - topRight},${y}
      ${topRight > 0 ? `Q ${x + width},${y} ${x + width},${y + topRight}` : `L ${x + width},${y}`}
      L ${x + width},${y + height - bottomRight}
      ${bottomRight > 0 ? `Q ${x + width},${y + height} ${x + width - bottomRight},${y + height}` : `L ${x + width},${y + height}`}
      L ${x + bottomLeft},${y + height}
      ${bottomLeft > 0 ? `Q ${x},${y + height} ${x},${y + height - bottomLeft}` : `L ${x},${y + height}`}
      L ${x},${y + topLeft}
      ${topLeft > 0 ? `Q ${x},${y} ${x + topLeft},${y}` : `L ${x},${y}`}
      Z
    `;
    return (
      <path
        d={path}
        fill={fill}
        fillOpacity={opacity}
        style={{ cursor: 'pointer', transition: 'fill-opacity 0.3s ease' }}
      />
    );
  }
  
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill={fill}
      fillOpacity={opacity}
      style={{ cursor: 'pointer', transition: 'fill-opacity 0.3s ease' }}
    />
  );
};

interface ColumnVisualization {
  columnName: string;
  columnIndex: number;
  type: 'numeric' | 'categorical';
  data: any[];
  usePieChart?: boolean;
}

export default function Visualization({ result }: VisualizationProps) {
  const { columns, values } = result;
  const [activeIndices, setActiveIndices] = useState<{ [key: number]: number | null }>({});
  const [selectedBars, setSelectedBars] = useState<{ [key: number]: string | null }>({});

  const columnVisualizations = useMemo(() => {
    if (columns.length === 0 || values.length === 0) {
      return [];
    }

    const visualizations: ColumnVisualization[] = [];

    columns.forEach((column, colIndex) => {
      const columnValues = values.map(row => row[colIndex]);
      const nonNullValues = columnValues.filter(v => v !== null && v !== '');

      if (nonNullValues.length === 0) {
        return; // Skip columns with no data
      }

      // Determine if column is numeric
      const numericValues = nonNullValues
        .map(v => parseFloat(String(v)))
        .filter(v => !isNaN(v));

      const isNumeric = numericValues.length > nonNullValues.length * 0.8;

      if (isNumeric && numericValues.length > 0) {
        // Create histogram for numeric column
        const bins = 15;
        const min = Math.min(...numericValues);
        const max = Math.max(...numericValues);
        const binSize = (max - min) / bins;

        const histogram = Array.from({ length: bins }, (_, i) => {
          const start = min + i * binSize;
          const end = i === bins - 1 ? max + 0.01 : start + binSize; // Include max in last bin
          const count = numericValues.filter(v => {
            if (i === bins - 1) {
              return v >= start && v <= end;
            }
            return v >= start && v < end;
          }).length;
          return {
            name: `${start.toFixed(2)}-${end.toFixed(2)}`,
            count
          };
        }).filter(bin => bin.count > 0); // Remove empty bins

        if (histogram.length > 0) {
          visualizations.push({
            columnName: column,
            columnIndex: colIndex,
            type: 'numeric',
            data: histogram
          });
        }
      } else {
        // Create distribution chart for categorical column
        const valueCounts = nonNullValues.reduce((acc: any, val) => {
          const key = String(val);
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {});

        const sortedEntries = Object.entries(valueCounts)
          .sort(([, a]: any, [, b]: any) => b - a)
          .slice(0, 15); // Limit to top 15 values for readability

        // Use bar chart if too many unique values, pie chart if fewer
        const usePieChart = sortedEntries.length <= 8;

        if (sortedEntries.length > 0) {
          visualizations.push({
            columnName: column,
            columnIndex: colIndex,
            type: 'categorical',
            data: sortedEntries.map(([name, value]) => ({ name, value, total: nonNullValues.length })),
            usePieChart
          });
        }
      }
    });

    return visualizations;
  }, [columns, values]);

  if (columnVisualizations.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 dark:text-slate-400">
        <p>No data available for visualization</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {columnVisualizations.map((viz) => (
        <div
          key={viz.columnIndex}
          className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-6 border border-slate-200 dark:border-slate-700"
        >
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">
            {viz.columnName}
            <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
              ({viz.type === 'numeric' ? 'Numeric' : 'Categorical'})
            </span>
          </h3>

          {viz.type === 'numeric' ? (
            <div className="space-y-2">
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={viz.data} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-slate-800 dark:bg-slate-900 border border-slate-600 rounded-lg shadow-lg p-3">
                            <p className="text-slate-200 font-semibold mb-2">{payload[0].payload.name}</p>
                            <p className="text-sm" style={{ color: payload[0].color }}>
                              {`Count: ${(payload[0].value as number).toLocaleString()}`}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="#3b82f6" 
                    radius={[8, 8, 0, 0]}
                    animationDuration={800}
                    onClick={(data: any) => {
                      setSelectedBars(prev => ({
                        ...prev,
                        [viz.columnIndex]: prev[viz.columnIndex] === data.name ? null : data.name
                      }));
                    }}
                    shape={(props: any) => (
                      <CustomBarShape {...props} selectedBar={selectedBars[viz.columnIndex]} fill="#3b82f6" />
                    )}
                  />
                  <Brush 
                    dataKey="name" 
                    height={30} 
                    stroke="#3b82f6"
                    fill="#1e293b"
                  />
                </BarChart>
              </ResponsiveContainer>
              {selectedBars[viz.columnIndex] && (
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Selected: <span className="font-semibold">{selectedBars[viz.columnIndex]}</span> - 
                  Count: <span className="font-semibold">
                    {viz.data.find((d: any) => d.name === selectedBars[viz.columnIndex])?.count.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          ) : viz.usePieChart ? (
            <div className="space-y-2">
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={viz.data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => {
                      if (percent < 0.05) return ''; // Hide labels for small slices
                      return `${name}: ${(percent * 100).toFixed(0)}%`;
                    }}
                    outerRadius={activeIndices[viz.columnIndex] !== null ? 110 : 100}
                    innerRadius={activeIndices[viz.columnIndex] !== null ? 50 : 40}
                    fill="#8884d8"
                    dataKey="value"
                    animationDuration={600}
                    onMouseEnter={(_, index) => {
                      setActiveIndices(prev => ({ ...prev, [viz.columnIndex]: index }));
                    }}
                    onMouseLeave={() => {
                      setActiveIndices(prev => ({ ...prev, [viz.columnIndex]: null }));
                    }}
                    onClick={(_, index) => {
                      setActiveIndices(prev => ({
                        ...prev,
                        [viz.columnIndex]: prev[viz.columnIndex] === index ? null : index
                      }));
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    {viz.data.map((entry: any, index: number) => {
                      const isActive = activeIndices[viz.columnIndex] === index;
                      return (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={COLORS[index % COLORS.length]}
                          stroke={isActive ? '#fff' : 'none'}
                          strokeWidth={isActive ? 3 : 0}
                          style={{
                            filter: activeIndices[viz.columnIndex] !== null && !isActive ? 'opacity(0.5)' : 'none',
                            transition: 'all 0.3s ease'
                          }}
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0];
                        const percent = ((data.value as number) / (data.payload as any).total * 100).toFixed(1);
                        return (
                          <div className="bg-slate-800 dark:bg-slate-900 border border-slate-600 rounded-lg shadow-lg p-3">
                            <p className="text-slate-200 font-semibold mb-2">{data.name}</p>
                            <p className="text-sm" style={{ color: data.color }}>
                              {`Count: ${(data.value as number).toLocaleString()}`}
                            </p>
                            <p className="text-sm text-slate-400">
                              {`Percentage: ${percent}%`}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    formatter={(value: string, entry: any) => (
                      <span style={{ color: entry.color, cursor: 'pointer' }}>{value}</span>
                    )}
                    onClick={(data: any) => {
                      const index = viz.data.findIndex((item: any) => item.name === data.value);
                      setActiveIndices(prev => ({
                        ...prev,
                        [viz.columnIndex]: prev[viz.columnIndex] === index ? null : index
                      }));
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {activeIndices[viz.columnIndex] !== null && (
                <div className="text-sm text-slate-600 dark:text-slate-400 text-center">
                  <span className="font-semibold" style={{ color: COLORS[activeIndices[viz.columnIndex]! % COLORS.length] }}>
                    {viz.data[activeIndices[viz.columnIndex]!]?.name}
                  </span>
                  {' - '}
                  Count: <span className="font-semibold">
                    {viz.data[activeIndices[viz.columnIndex]!]?.value.toLocaleString()}
                  </span>
                  {' - '}
                  Percentage: <span className="font-semibold">
                    {((viz.data[activeIndices[viz.columnIndex]!]?.value / (viz.data[0] as any).total) * 100).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={viz.data} layout="vertical" margin={{ top: 20, right: 30, left: 150, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    width={150}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0];
                        const percent = ((data.value as number) / (data.payload as any).total * 100).toFixed(1);
                        return (
                          <div className="bg-slate-800 dark:bg-slate-900 border border-slate-600 rounded-lg shadow-lg p-3">
                            <p className="text-slate-200 font-semibold mb-2">{data.name}</p>
                            <p className="text-sm" style={{ color: data.color }}>
                              {`Count: ${(data.value as number).toLocaleString()}`}
                            </p>
                            <p className="text-sm text-slate-400">
                              {`Percentage: ${percent}%`}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{ fill: 'rgba(139, 92, 246, 0.1)' }}
                  />
                  <Bar 
                    dataKey="value" 
                    fill="#8b5cf6" 
                    radius={[0, 8, 8, 0]}
                    animationDuration={800}
                    onClick={(data: any) => {
                      setSelectedBars(prev => ({
                        ...prev,
                        [viz.columnIndex]: prev[viz.columnIndex] === data.name ? null : data.name
                      }));
                    }}
                    shape={(props: any) => (
                      <CustomBarShape {...props} selectedBar={selectedBars[viz.columnIndex]} fill="#8b5cf6" />
                    )}
                  />
                </BarChart>
              </ResponsiveContainer>
              {selectedBars[viz.columnIndex] && (
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Selected: <span className="font-semibold">{selectedBars[viz.columnIndex]}</span> - 
                  Count: <span className="font-semibold">
                    {viz.data.find((d: any) => d.name === selectedBars[viz.columnIndex])?.value.toLocaleString()}
                  </span>
                  {' - '}
                  Percentage: <span className="font-semibold">
                    {((viz.data.find((d: any) => d.name === selectedBars[viz.columnIndex])?.value / (viz.data[0] as any).total) * 100).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
