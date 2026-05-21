'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  getReports, 
  isSupabaseConfigured 
} from '@/lib/reports';
import { Report } from '@/types/report';
import { 
  BarChart3, 
  Flame, 
  CheckCircle, 
  AlertTriangle, 
  ChevronRight, 
  TrendingUp,
  Inbox,
  Sparkles
} from 'lucide-react';

export default function DashboardPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadReports() {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getReports();
        setReports(data);
      } catch (err: unknown) {
        console.error(err);
        setErrorMsg('Failed to load dashboard metrics.');
      } finally {
        setIsLoading(false);
      }
    }

    loadReports();
  }, []);

  // 1. KPI Calculations
  const totalReports = reports.length;
  const highPriorityReports = reports.filter((r) => r.priority_score >= 60);
  const highPriorityCount = highPriorityReports.length;
  const fixedCount = reports.filter((r) => r.status === 'fixed').length;

  // 2. Most common category
  const categoryCounts: Record<string, number> = {};
  reports.forEach((r) => {
    categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
  });

  let mostCommonCategory = 'None';
  let maxCatCount = 0;
  Object.entries(categoryCounts).forEach(([cat, count]) => {
    if (count > maxCatCount) {
      maxCatCount = count;
      mostCommonCategory = cat;
    }
  });

  // 3. Top 10 priority issues
  const topTen = [...reports]
    .sort((a, b) => b.priority_score - a.priority_score)
    .slice(0, 10);

  // 4. Heatmap Cell Density calculation (5x5 grid map of central Bangkok)
  // Latitude ranges: 13.70 to 13.80 (0.02 step)
  // Longitude ranges: 100.50 to 100.60 (0.02 step)
  const getGridCounts = () => {
    const grid = Array(5)
      .fill(0)
      .map(() => Array(5).fill(0));

    reports.forEach((r) => {
      let row = Math.floor((13.80 - r.latitude) / 0.02);
      let col = Math.floor((r.longitude - 100.50) / 0.02);

      // Clamp coordinates to stay in the 5x5 grid boundaries
      row = Math.max(0, Math.min(4, row));
      col = Math.max(0, Math.min(4, col));

      // Active reported or reviewing issues add more weight than fixed issues
      if (r.status !== 'fixed') {
        grid[row][col] += 1;
      }
    });

    return grid;
  };

  const heatmapGrid = getGridCounts();

  // Heatmap styling based on obstacle count in that grid cell
  const getHeatmapColorClass = (count: number) => {
    if (count === 0) return 'bg-slate-100 border-slate-200 text-slate-400';
    if (count === 1) return 'bg-orange-100 border-orange-200 text-orange-700';
    if (count === 2) return 'bg-orange-300 border-orange-400 text-orange-950 font-bold';
    return 'bg-red-500 border-red-600 text-white font-extrabold animate-pulse-slow';
  };

  // 5. Category breakdown calculations
  const totalCategoryInstances = Object.values(categoryCounts).reduce((a, b) => a + b, 0);

  const getSeverityBadgeClass = (severity: number) => {
    if (severity >= 4) return 'bg-red-50 text-red-700 border-red-200';
    if (severity === 3) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'fixed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'reviewing':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-rose-100 text-rose-800 border-rose-200';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between pb-6 border-b border-slate-200">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Infrastructure Intelligence Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500 font-medium">
            Strategic decision metrics to prioritize and coordinate civic accessibility repairs.
          </p>
        </div>
        {!isSupabaseConfigured() && (
          <div className="mt-3 md:mt-0 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 border border-slate-200 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-slate-400" />
            Displaying Local Seed Fallbacks
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-[400px]">
          <span className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
          <span className="text-sm font-semibold text-slate-500 font-medium">Fetching dashboard aggregates...</span>
        </div>
      ) : errorMsg ? (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center max-w-md mx-auto">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-red-800">Metrics Load Error</h2>
          <p className="text-xs text-red-600 mt-2 font-medium">{errorMsg}</p>
        </div>
      ) : (
        <>
          {/* 1. Summary Cards Grid */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Total Reports */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <Inbox className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Total Reports</span>
                <span className="block text-2xl font-black text-slate-900 mt-0.5">{totalReports}</span>
              </div>
            </div>

            {/* High Priority */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <Flame className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">High Priority</span>
                <span className="block text-2xl font-black text-rose-600 mt-0.5">{highPriorityCount}</span>
              </div>
            </div>

            {/* Fixed/Resolved */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle className="h-6 w-6" />
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Fixed Obstacles</span>
                <span className="block text-2xl font-black text-emerald-600 mt-0.5">
                  {fixedCount} <span className="text-xs text-slate-400 font-medium font-sans">({Math.round((fixedCount / (totalReports || 1)) * 100)}%)</span>
                </span>
              </div>
            </div>

            {/* Most Common Category */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <BarChart3 className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Top Vulnerability</span>
                <span className="block text-base font-extrabold text-slate-900 mt-0.5 truncate leading-tight" title={mostCommonCategory}>
                  {mostCommonCategory}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Analytical Columns (Heatmap + Category breakdown) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Category breakdown (7 spans) */}
            <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight mb-6 flex items-center gap-2 pb-3 border-b border-slate-100">
                <TrendingUp className="h-5 w-5 text-primary" />
                Category Distribution Matrix
              </h3>
              
              <div className="space-y-4">
                {Object.entries(categoryCounts)
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, count]) => {
                    const percentage = Math.round((count / (totalCategoryInstances || 1)) * 100);
                    return (
                      <div key={cat} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-700">{cat}</span>
                          <span className="text-slate-500">
                            {count} reports <span className="text-slate-400">({percentage}%)</span>
                          </span>
                        </div>
                        {/* CSS Bar Chart */}
                        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200/50">
                          <div 
                            style={{ width: `${percentage}%` }}
                            className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* GIS Mock Heatmap (5 spans) */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 tracking-tight mb-2 flex items-center gap-2">
                  <Flame className="h-5 w-5 text-rose-500" />
                  Neighborhood Density Grid
                </h3>
                <p className="text-xs text-slate-500 font-medium mb-6">
                  Relative spatial clustering of active mobility barriers across central districts.
                </p>
              </div>

              {/* 5x5 grid cells representing spatial regions */}
              <div className="grid grid-cols-5 gap-2 max-w-sm mx-auto w-full aspect-square border border-slate-200 p-2 rounded-2xl bg-slate-50/50 shadow-inner">
                {heatmapGrid.map((row, rIdx) => 
                  row.map((count, cIdx) => (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      className={`flex items-center justify-center rounded-xl border text-xs font-black transition-all aspect-square relative group ${getHeatmapColorClass(
                        count
                      )}`}
                    >
                      {count > 0 ? count : ''}
                      
                      {/* Tooltip on hover */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-900 text-white text-[9px] font-bold py-1 px-2 rounded shadow-md z-30 whitespace-nowrap pointer-events-none">
                        District Cell • {count} active incidents
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Grid Legends */}
              <div className="mt-6 flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <span>← WEST (Rama I)</span>
                <span>EAST (Asoke) →</span>
              </div>
            </div>
          </div>

          {/* 3. Top 10 prioritized incidents table */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight mb-5 flex items-center gap-2 pb-3 border-b border-slate-100">
              <Sparkles className="h-5 w-5 text-teal-500" />
              Top 10 High-Priority Access Barriers
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-medium text-slate-600 min-w-[650px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3 px-2 w-12 text-center">Rank</th>
                    <th className="py-3 px-4">Problem Description</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4 text-center">Severity</th>
                    <th className="py-3 px-4 text-center">Priority Score</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topTen.map((rep, idx) => (
                    <tr 
                      key={rep.id} 
                      className={`hover:bg-slate-50 transition-colors ${
                        rep.priority_score >= 100 ? 'bg-rose-50/20' : ''
                      }`}
                    >
                      <td className="py-4 px-2 text-center font-extrabold text-slate-900">
                        {idx + 1}
                      </td>
                      <td className="py-4 px-4 font-bold text-slate-900">
                        <Link href={`/reports/${rep.id}`} className="hover:underline hover:text-primary">
                          {rep.title}
                        </Link>
                      </td>
                      <td className="py-4 px-4 text-slate-500">
                        {rep.category}
                      </td>
                      <td className="py-4 px-4 text-slate-500 truncate max-w-[150px]" title={rep.location_name}>
                        {rep.location_name}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center justify-center h-6 w-6 rounded-full border font-bold text-[11px] ${getSeverityBadgeClass(
                          rep.severity
                        )}`}>
                          {rep.severity}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center font-black text-primary text-sm">
                        {rep.priority_score}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wide ${getStatusBadgeClass(
                          rep.status
                        )}`}>
                          {rep.status}
                        </span>
                      </td>
                      <td className="py-4 px-2 text-center">
                        <Link 
                          href={`/reports/${rep.id}`}
                          className="text-slate-400 hover:text-primary transition-colors"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}

                  {topTen.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400 font-bold">
                        No accessibility barriers reported yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
