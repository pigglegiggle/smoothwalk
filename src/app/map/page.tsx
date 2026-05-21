'use client';

/* eslint-disable @next/next/no-img-element */

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  getReports, 
  isSupabaseConfigured 
} from '@/lib/reports';
import { Report } from '@/types/report';
import { 
  MapPin, 
  SlidersHorizontal, 
  Layers, 
  ChevronRight, 
  Calendar,
  AlertTriangle,
  FolderOpen
} from 'lucide-react';

// Bangkok Coordinates bounding box for mock plotting
const LAT_MIN = 13.70;
const LAT_MAX = 13.80;
const LNG_MIN = 100.50;
const LNG_MAX = 100.60;

// Landmarks to overlay on the mock map to give it a realistic GIS feel
const LANDMARKS = [
  { name: 'Ari Neighborhood', lat: 13.7797, lng: 100.5447 },
  { name: 'Victory Monument', lat: 13.7649, lng: 100.5383 },
  { name: 'Siam Square', lat: 13.7456, lng: 100.5342 },
  { name: 'Silom / Sala Daeng', lat: 13.7285, lng: 100.5348 },
  { name: 'Sathorn District', lat: 13.7212, lng: 100.5280 },
  { name: 'Sukhumvit / Asok', lat: 13.7371, lng: 100.5604 },
  { name: 'MRT Cultural Centre', lat: 13.7663, lng: 100.5701 },
  { name: 'Khlong Toei Market', lat: 13.7210, lng: 100.5585 },
];

export default function MapPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filter and Sort states
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'priority'>('priority');

  // Selected Pin state
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  useEffect(() => {
    async function loadReports() {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getReports();
        setReports(data);
        if (data.length > 0) {
          // Default select the highest priority report
          setSelectedReport(data[0]);
        }
      } catch (err: unknown) {
        console.error(err);
        setErrorMsg('Could not fetch reports from the database.');
      } finally {
        setIsLoading(false);
      }
    }

    loadReports();
  }, []);

  // Map coordinates to percentage positions
  const getCoordinatesPct = (lat: number, lng: number) => {
    // Math formulas to translate latitude/longitude into percentage
    let x = ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * 100;
    let y = 100 - ((lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * 100;

    // Clamp between 5% and 95% to prevent clipping at boundaries
    x = Math.max(5, Math.min(95, x));
    y = Math.max(5, Math.min(95, y));

    return { x: `${x.toFixed(2)}%`, y: `${y.toFixed(2)}%` };
  };

  // Categories list derived from reports
  const categoriesList = ['all', ...Array.from(new Set(reports.map((r) => r.category)))];

  // Filtering logic
  const filteredReports = reports.filter((r) => {
    const categoryMatch = selectedCategory === 'all' || r.category === selectedCategory;
    const statusMatch = selectedStatus === 'all' || r.status === selectedStatus;
    return categoryMatch && statusMatch;
  });

  // Sorting logic
  const sortedReports = [...filteredReports].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    } else {
      return b.priority_score - a.priority_score;
    }
  });

  // Pin styling based on severity score
  const getPinColorClass = (severity: number, isSelected: boolean) => {
    if (isSelected) {
      return 'bg-slate-900 border-white text-white scale-125 z-30 ring-4 ring-primary/30';
    }
    if (severity >= 4) {
      return 'bg-rose-500 border-white text-white hover:bg-rose-600 hover:scale-115 z-10'; // High
    } else if (severity === 3) {
      return 'bg-amber-500 border-white text-white hover:bg-amber-600 hover:scale-115 z-10'; // Medium
    } else {
      return 'bg-emerald-500 border-white text-white hover:bg-emerald-600 hover:scale-115 z-10'; // Low
    }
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Title */}
      <div className="md:flex md:items-center md:justify-between mb-8 pb-4 border-b border-slate-200">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Urban Obstacle Map
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 font-medium">
            Visualizing reported accessibility blocks across Bangkok neighborhoods.
          </p>
        </div>
        {!isSupabaseConfigured() && (
          <div className="mt-3 md:mt-0 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 border border-slate-200 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-slate-400" />
            Running in Local Demo Mode
          </div>
        )}
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Filters column (3 spans) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 pb-3 border-b border-slate-100">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              Filter & Sort Reports
            </h2>

            {/* Category Filter */}
            <div>
              <label htmlFor="categoryFilter" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Category
              </label>
              <select
                id="categoryFilter"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:border-primary bg-white text-slate-700 transition-colors"
              >
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label htmlFor="statusFilter" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Status
              </label>
              <select
                id="statusFilter"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="block w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:border-primary bg-white text-slate-700 transition-colors"
              >
                <option value="all">All Statuses</option>
                <option value="reported">Reported</option>
                <option value="reviewing">Reviewing</option>
                <option value="fixed">Fixed</option>
              </select>
            </div>

            {/* Sort Toggle */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Sort By
              </label>
              <div className="flex gap-2 p-1 rounded-xl bg-slate-50 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setSortBy('priority')}
                  className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-lg tracking-wider transition-all ${
                    sortBy === 'priority'
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Priority Score
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy('newest')}
                  className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-lg tracking-wider transition-all ${
                    sortBy === 'newest'
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Newest First
                </button>
              </div>
            </div>
          </div>

          {/* Severity Legend */}
          <div className="bg-slate-900 text-slate-300 p-5 rounded-2xl border border-slate-850 shadow-sm text-xs">
            <h3 className="font-bold text-white mb-3 flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-teal-400" />
              Map Severity Color Code
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full bg-rose-500 border border-white/20 shrink-0" />
                <span className="font-semibold text-slate-200">High Severity (4 - 5)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full bg-amber-500 border border-white/20 shrink-0" />
                <span className="font-semibold text-slate-200">Medium Severity (3)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full bg-emerald-500 border border-white/20 shrink-0" />
                <span className="font-semibold text-slate-200">Low Severity (1 - 2)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Map column (6 spans) */}
        <div className="lg:col-span-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-[500px] bg-white rounded-3xl border border-slate-200 shadow-sm">
              <span className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
              <span className="text-sm font-semibold text-slate-500">Loading incident data...</span>
            </div>
          ) : errorMsg ? (
            <div className="flex flex-col items-center justify-center h-[500px] bg-red-50 text-red-800 rounded-3xl border border-red-200 shadow-sm p-6 text-center">
              <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
              <span className="text-base font-bold mb-2">Error Loading Map</span>
              <span className="text-xs text-red-600 font-medium max-w-sm">{errorMsg}</span>
            </div>
          ) : (
            <div className="relative w-full h-[550px] bg-white rounded-3xl border border-slate-200 shadow-inner grid-bg overflow-hidden flex flex-col">
              
              {/* Compass grid marker overlays */}
              <div className="absolute top-4 left-4 bg-slate-900/5 backdrop-blur-xs px-2.5 py-1.5 rounded-lg border border-slate-900/10 text-[9px] font-bold text-slate-600 pointer-events-none select-none z-0">
                BANGKOK METROPOLIS GRID
              </div>

              {/* Landmark background labels (simulates a real GIS map layout) */}
              {LANDMARKS.map((land) => {
                const { x, y } = getCoordinatesPct(land.lat, land.lng);
                return (
                  <div
                    key={land.name}
                    style={{ left: x, top: y }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 select-none pointer-events-none text-[10px] font-black uppercase text-slate-350 tracking-wider z-0 text-center opacity-60"
                  >
                    • {land.name}
                  </div>
                );
              })}

              {/* Clickable pins representing actual reports */}
              {sortedReports.map((rep) => {
                const { x, y } = getCoordinatesPct(rep.latitude, rep.longitude);
                const isSelected = selectedReport?.id === rep.id;
                return (
                  <button
                    key={rep.id}
                    type="button"
                    style={{ left: x, top: y }}
                    onClick={() => setSelectedReport(rep)}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-md cursor-pointer transition-all duration-300 font-bold text-xs ${getPinColorClass(
                      rep.severity,
                      isSelected
                    )}`}
                    title={`${rep.title} (Severity: ${rep.severity})`}
                  >
                    <MapPin className="h-4 w-4" />
                  </button>
                );
              })}

              {/* Filter warning if no reports match filters */}
              {sortedReports.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100/70 backdrop-blur-xs z-20 p-6 text-center">
                  <FolderOpen className="h-10 w-10 text-slate-400 mb-2" />
                  <span className="text-sm font-bold text-slate-700">No Reports Match Filter</span>
                  <span className="text-xs text-slate-500 mt-1 max-w-xs">
                    Try clearing your category or status filters to locate obstacles.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right drawer column for selected pin details (3 spans) */}
        <div className="lg:col-span-3">
          {selectedReport ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col animate-fade-in">
              {/* Report image */}
              <div className="relative w-full h-44 bg-slate-100">
                <img
                  src={selectedReport.image_url}
                  alt={selectedReport.title}
                  className="w-full h-full object-cover"
                />
                <span className={`absolute top-3 left-3 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${getStatusBadgeClass(
                  selectedReport.status
                )}`}>
                  {selectedReport.status}
                </span>
                
                <span className="absolute bottom-3 right-3 bg-slate-950/80 text-white font-extrabold text-[10px] px-2 py-0.5 rounded backdrop-blur-xs">
                  Severity: {selectedReport.severity}/5
                </span>
              </div>

              {/* Report text info */}
              <div className="p-5 space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-primary">
                    {selectedReport.category}
                  </span>
                  <h2 className="text-base font-extrabold text-slate-900 tracking-tight leading-snug">
                    {selectedReport.title}
                  </h2>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="font-semibold truncate">{selectedReport.location_name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="font-semibold">
                      {new Date(selectedReport.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                  {selectedReport.description || 'No additional description provided.'}
                </p>

                {/* Priority Score Summary */}
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex justify-between items-center text-center">
                  <div className="text-left">
                    <span className="block text-[9px] uppercase font-bold text-slate-400 tracking-wider">
                      Priority Rating
                    </span>
                    <span className="text-[10px] font-semibold text-slate-600 mt-0.5 block leading-none">
                      Weighted Score
                    </span>
                  </div>
                  <span className="text-3xl font-black tracking-tight text-primary leading-none">
                    {selectedReport.priority_score}
                  </span>
                </div>

                {/* CTA Link */}
                <Link
                  href={`/reports/${selectedReport.id}`}
                  className="w-full inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary-hover active:scale-[0.98] transition-all gap-1.5"
                >
                  Inspect & Update Status
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 p-8 rounded-2xl border border-dashed border-slate-350 text-center text-slate-500">
              <MapPin className="mx-auto h-8 w-8 text-slate-400 mb-2" />
              <span className="block text-xs font-bold">Select a map pin</span>
              <span className="block text-[10px] text-slate-450 mt-1">
                Click any coordinate pin on the grid to inspect barrier analytics.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
