'use client';

/* eslint-disable @next/next/no-img-element */

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { 
  getReportById, 
  updateReportStatus, 
  isSupabaseConfigured 
} from '@/lib/reports';
import { Report } from '@/types/report';
import { 
  MapPin, 
  Calendar, 
  ArrowLeft,
  ShieldAlert,
  Clock,
  Wrench,
  Image as ImageIcon
} from 'lucide-react';
import Link from 'next/link';

export default function ReportDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [report, setReport] = useState<Report | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Status update states
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  useEffect(() => {
    async function loadReport() {
      if (!id) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getReportById(id);
        if (data) {
          setReport(data);
        } else {
          setErrorMsg('This incident report does not exist in our registry.');
        }
      } catch (err: unknown) {
        console.error(err);
        setErrorMsg('Failed to load incident details from database.');
      } finally {
        setIsLoading(false);
      }
    }

    loadReport();
  }, [id]);

  // Handle status update
  const handleStatusChange = async (newStatus: 'reported' | 'reviewing' | 'fixed') => {
    if (!id || !report) return;
    setIsUpdating(true);
    setUpdateError(null);
    try {
      const updated = await updateReportStatus(id, newStatus);
      setReport(updated);
    } catch (err: unknown) {
      console.error(err);
      setUpdateError('Could not update report status in database.');
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'fixed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-250 font-bold';
      case 'reviewing':
        return 'bg-amber-100 text-amber-800 border-amber-250 font-bold';
      default:
        return 'bg-rose-100 text-rose-800 border-rose-250 font-bold';
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px]">
        <span className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <span className="text-sm font-semibold text-slate-500 font-medium">Fetching incident registry...</span>
      </div>
    );
  }

  if (errorMsg || !report) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="bg-red-50 border border-red-200 rounded-3xl p-8 shadow-sm">
          <ShieldAlert className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-red-800">Incident Not Found</h2>
          <p className="text-xs text-red-600 mt-2 font-medium">{errorMsg || 'Failed to locate record.'}</p>
          <Link
            href="/map"
            className="mt-6 inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Incident Map
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Back link */}
      <div>
        <Link
          href="/map"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Incident Map
        </Link>
      </div>

      {/* Title block */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold border uppercase bg-slate-100 text-slate-600 border-slate-200">
            {report.category}
          </span>
          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold border uppercase tracking-wide ${getStatusBadgeClass(
            report.status
          )}`}>
            {report.status}
          </span>
          {!isSupabaseConfigured() && (
            <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
              Local Session
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
          {report.title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-slate-400" />
            <span className="font-bold text-slate-700">{report.location_name}</span>
            <span className="text-slate-350">
              ({report.latitude.toFixed(4)}, {report.longitude.toFixed(4)})
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span>
              Reported:{' '}
              {new Date(report.created_at).toLocaleDateString(undefined, {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Grid: Stats & Timeline (2 columns) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Metrics & Desc (8 spans) */}
        <div className="md:col-span-8 space-y-8">
          
          {/* Metrics Grid Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            
            {/* Priority Score */}
            <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 shadow text-center">
              <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Priority Rating</span>
              <span className="block text-3xl font-black mt-1 text-teal-400 tracking-tight">{report.priority_score}</span>
            </div>

            {/* Severity */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
              <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Severity</span>
              <span className="block text-3xl font-black mt-1 text-slate-900 tracking-tight">{report.severity}/5</span>
            </div>

            {/* Impact */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
              <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Accessibility</span>
              <span className="block text-3xl font-black mt-1 text-slate-900 tracking-tight">{report.accessibility_impact}/5</span>
            </div>

            {/* Importance */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
              <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Location</span>
              <span className="block text-3xl font-black mt-1 text-slate-900 tracking-tight">{report.location_importance}/5</span>
            </div>
          </div>

          {/* Description Block */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Incident Narrative</h3>
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              {report.description || 'No additional descriptive comments were logged by the reporter.'}
            </p>
            <div className="pt-2 flex justify-between items-center text-[11px] font-semibold text-slate-400 border-t border-slate-100">
              <span>Recurrence count: {report.report_count} user reports</span>
              <span>Updated: {new Date(report.updated_at).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Before / After Photo Comparison Section */}
          <div className="space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-primary" />
              Before / After Remediation comparison
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Before original image */}
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm flex flex-col">
                <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider p-3 border-b border-slate-100 bg-slate-50/50">
                  Before (Original Incident Photo)
                </span>
                <div className="relative h-48 w-full bg-slate-100">
                  <img
                    src={report.image_url}
                    alt="Incident scene prior to repair"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* After Resolved image placeholder or photo */}
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
                <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider p-3 border-b border-slate-100 bg-slate-50/50">
                  After (Resolved & Repaired)
                </span>

                {report.status === 'fixed' ? (
                  <div className="flex flex-col flex-grow">
                    <div className="relative h-48 w-full bg-slate-100">
                      {/* Beautiful resolved public placeholder image from unsplash */}
                      <img
                        src="https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=800"
                        alt="Restored accessible sidewalk location"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 text-center flex-grow bg-slate-50/50 min-h-[192px]">
                    <Clock className="h-8 w-8 text-slate-400 mb-2" />
                    <span className="block text-xs font-bold text-slate-700">No after-repair photo yet</span>
                    <span className="block text-[10px] text-slate-500 mt-1 max-w-[200px] leading-normal mx-auto">
                      Maintenance crews have not marked this incident as resolved.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Timeline & Actions (4 spans) */}
        <div className="md:col-span-4 space-y-6 md:sticky md:top-24">
          
          {/* Progression Timeline */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 pb-3 border-b border-slate-100">
              Remediation Lifecycle
            </h3>

            {/* Stepper Vertical */}
            <div className="space-y-6 relative pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-250">
              
              {/* Stepper step 1: Reported */}
              <div className="relative flex gap-3 text-xs leading-normal">
                <span className="absolute -left-[23px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white font-bold border-2 border-white shadow-sm">
                  ✓
                </span>
                <div>
                  <span className="block font-bold text-slate-800">Incident Reported</span>
                  <span className="text-[10px] text-slate-500">Log generated successfully</span>
                </div>
              </div>

              {/* Stepper step 2: Reviewing */}
              <div className="relative flex gap-3 text-xs leading-normal">
                <span className={`absolute -left-[23px] top-0 flex h-6 w-6 items-center justify-center rounded-full font-bold border-2 border-white shadow-sm text-[10px] ${
                  report.status === 'reviewing' || report.status === 'fixed'
                    ? 'bg-amber-500 text-white'
                    : 'bg-slate-200 text-slate-500'
                }`}>
                  {report.status === 'reviewing' || report.status === 'fixed' ? '✓' : '2'}
                </span>
                <div>
                  <span className={`block font-bold ${
                    report.status === 'reviewing' || report.status === 'fixed' ? 'text-slate-800' : 'text-slate-400'
                  }`}>
                    Review & Engineering
                  </span>
                  <span className="text-[10px] text-slate-500">Under municipal assessment</span>
                </div>
              </div>

              {/* Stepper step 3: Fixed */}
              <div className="relative flex gap-3 text-xs leading-normal">
                <span className={`absolute -left-[23px] top-0 flex h-6 w-6 items-center justify-center rounded-full font-bold border-2 border-white shadow-sm text-[10px] ${
                  report.status === 'fixed'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-200 text-slate-500'
                }`}>
                  {report.status === 'fixed' ? '✓' : '3'}
                </span>
                <div>
                  <span className={`block font-bold ${
                    report.status === 'fixed' ? 'text-slate-800' : 'text-slate-400'
                  }`}>
                    Remediation Complete
                  </span>
                  <span className="text-[10px] text-slate-500">Walkway fully accessible</span>
                </div>
              </div>
            </div>
          </div>

          {/* Admin status update buttons */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-850 shadow-lg space-y-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">
                Demo Admin Actions
              </span>
              <h3 className="text-sm font-bold text-white">
                Update Obstacle Status
              </h3>
            </div>

            {updateError && (
              <div className="rounded-lg bg-red-950 p-3 border border-red-900 text-[10px] text-red-400 font-semibold leading-normal">
                {updateError}
              </div>
            )}

            <div className="space-y-2 pt-1 text-xs">
              <button
                type="button"
                disabled={isUpdating || report.status === 'reviewing'}
                onClick={() => handleStatusChange('reviewing')}
                className={`w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold transition-all ${
                  report.status === 'reviewing'
                    ? 'bg-slate-800 text-slate-500 border border-slate-850/50 cursor-not-allowed'
                    : 'bg-amber-600 hover:bg-amber-500 text-white shadow-sm'
                }`}
              >
                <Clock className="h-4 w-4 shrink-0" />
                Mark as Reviewing
              </button>

              <button
                type="button"
                disabled={isUpdating || report.status === 'fixed'}
                onClick={() => handleStatusChange('fixed')}
                className={`w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold transition-all ${
                  report.status === 'fixed'
                    ? 'bg-slate-800 text-slate-500 border border-slate-850/50 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                }`}
              >
                <Wrench className="h-4 w-4 shrink-0" />
                Mark as Fixed
              </button>

              {report.status !== 'reported' && (
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => handleStatusChange('reported')}
                  className="w-full inline-flex items-center justify-center px-4 py-2 rounded-xl border border-slate-700 font-bold hover:bg-slate-850 hover:text-white transition-all text-[11px] text-slate-400"
                >
                  Reset to Reported
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
