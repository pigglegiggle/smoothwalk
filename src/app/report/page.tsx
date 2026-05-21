'use client';

/* eslint-disable @next/next/no-img-element */

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  AlertTriangle, 
  MapPin, 
  Compass, 
  Upload, 
  X, 
  Sparkles, 
  Calculator, 
  Info,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { createReport, uploadReportImage } from '@/lib/reports';
import { ReportInput } from '@/types/report';
import confetti from 'canvas-confetti';

const CATEGORIES = [
  'Broken sidewalk',
  'Dangerous ramp',
  'Missing ramp',
  'Missing handrail',
  'Bus stop without seating',
  'Blocked walkway',
  'Poor lighting',
  'Unsafe crossing',
  'Uneven surface',
  'Other',
];

const BANGKOK_DEMO_LOCATIONS = [
  { name: 'Siam Square', lat: 13.7456, lng: 100.5342, loc: 'Siam Square, Pathum Wan' },
  { name: 'BTS Asok', lat: 13.7371, lng: 100.5604, loc: 'BTS Asok Intersection, Sukhumvit' },
  { name: 'Ari Neighborhood', lat: 13.7797, lng: 100.5447, loc: 'Phahonyothin Soi 7, Ari' },
  { name: 'Silom Crossing', lat: 13.7285, lng: 100.5348, loc: 'Silom Road near BTS Sala Daeng' },
];

export default function ReportPage() {
  const router = useRouter();

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [severity, setSeverity] = useState(3);
  const [accessibilityImpact, setAccessibilityImpact] = useState(3);
  const [locationImportance, setLocationImportance] = useState(3);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Status states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  // Live priority score
  const livePriorityScore = severity * accessibilityImpact * locationImportance;

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Handle image selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(null);
  };

  // Browser Geolocation
  const detectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setLocationName('Detected Current Location');
      },
      (error) => {
        console.error('Geolocation error:', error);
        alert('Could not detect location. Please input coordinates manually or select a Bangkok Demo Pin.');
      }
    );
  };

  // Autofill Bangkok templates
  const selectDemoLocation = (demo: typeof BANGKOK_DEMO_LOCATIONS[0]) => {
    setLatitude(demo.lat.toString());
    setLongitude(demo.lng.toString());
    setLocationName(demo.loc);
  };

  // Submit report
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    // Validation
    if (!title.trim()) {
      setErrorMsg('Please enter a descriptive problem title.');
      setIsSubmitting(false);
      return;
    }
    if (!locationName.trim()) {
      setErrorMsg('Please enter a location description.');
      setIsSubmitting(false);
      return;
    }
    if (!latitude || !longitude || isNaN(Number(latitude)) || isNaN(Number(longitude))) {
      setErrorMsg('Please enter valid numerical latitude and longitude coordinates.');
      setIsSubmitting(false);
      return;
    }

    try {
      let imageUrl = '';
      if (imageFile) {
        imageUrl = await uploadReportImage(imageFile);
      } else {
        // Default visual placeholder to look polished in the detail view if no file uploaded
        imageUrl = 'https://images.unsplash.com/photo-1596280424566-f14d8f07b1d9?auto=format&fit=crop&q=80&w=800';
      }

      const input: ReportInput = {
        title: title.trim(),
        category,
        description: description.trim() || undefined,
        location_name: locationName.trim(),
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        severity,
        accessibility_impact: accessibilityImpact,
        location_importance: locationImportance,
        image_url: imageUrl || undefined,
      };

      const result = await createReport(input);

      // Trigger Confetti!
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
      });

      setCreatedId(result.id);
      setShowSuccessModal(true);
    } catch (err: unknown) {
      console.error(err);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while saving the report. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 relative">
      <div className="md:flex md:items-center md:justify-between mb-8 pb-6 border-b border-slate-200">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Report an Obstacle
          </h1>
          <p className="mt-2 text-sm text-slate-500 font-medium">
            Document mobility barriers to provide high-quality urban accessibility intelligence.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Form Column */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          {errorMsg && (
            <div className="rounded-xl bg-red-50 p-4 border border-red-200 animate-fade-in">
              <div className="flex gap-2.5">
                <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
                <span className="text-sm font-semibold text-red-800">{errorMsg}</span>
              </div>
            </div>
          )}

          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-bold text-slate-800">
              Problem Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Broken sidewalk in front of bus stop"
              required
              className="mt-1.5 block w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all placeholder-slate-400"
            />
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category" className="block text-sm font-bold text-slate-800">
              Incident Category <span className="text-red-500">*</span>
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 block w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none bg-white transition-all"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-bold text-slate-800">
              Detailed Description
            </label>
            <textarea
              id="description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue, how it impacts mobility (e.g. wheelchair cannot squeeze past, blind tactile paths cut off), and potential hazards."
              className="mt-1.5 block w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all placeholder-slate-400 resize-none"
            />
          </div>

          {/* Location Name */}
          <div>
            <label htmlFor="location_name" className="block text-sm font-bold text-slate-800">
              Location Description <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="location_name"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="e.g., Sukhumvit Soi 21 near Asoke MRT Exit 1"
              required
              className="mt-1.5 block w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all placeholder-slate-400"
            />
          </div>

          {/* Coordinates Helper */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Compass className="h-4 w-4 text-primary" />
                Geographical Coordinates
              </span>
              <button
                type="button"
                onClick={detectLocation}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:text-primary-hover bg-white border border-slate-200 px-2.5 py-1 rounded-lg shadow-sm transition-all"
              >
                <MapPin className="h-3 w-3" />
                Detect My Location
              </button>
            </div>

            {/* Quick Demo Coordinates buttons */}
            <div className="mb-4">
              <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1.5">
                Quick Autofill (Bangkok Demo Pins)
              </span>
              <div className="flex flex-wrap gap-2">
                {BANGKOK_DEMO_LOCATIONS.map((demo) => (
                  <button
                    key={demo.name}
                    type="button"
                    onClick={() => selectDemoLocation(demo)}
                    className="text-[11px] font-medium text-slate-600 bg-white hover:bg-teal-50 hover:text-primary border border-slate-200 px-2.5 py-1 rounded-lg transition-all"
                  >
                    📍 {demo.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="latitude" className="block text-xs font-bold text-slate-500">
                  Latitude
                </label>
                <input
                  type="text"
                  id="latitude"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="e.g., 13.7456"
                  required
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-primary focus:outline-none bg-white"
                />
              </div>
              <div>
                <label htmlFor="longitude" className="block text-xs font-bold text-slate-500">
                  Longitude
                </label>
                <input
                  type="text"
                  id="longitude"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="e.g., 100.5342"
                  required
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-primary focus:outline-none bg-white"
                />
              </div>
            </div>
          </div>

          {/* Form Metrics (1-5 Scales) */}
          <div className="space-y-4 pt-2">
            {/* Severity */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-bold text-slate-800">
                  Severity Score: <span className="text-primary font-extrabold">{severity}/5</span>
                </label>
                <span className="text-[11px] font-semibold text-slate-500">
                  {severity === 1 ? 'Mild trip hazard' : severity === 3 ? 'Significant barrier' : 'Highly dangerous / Complete block'}
                </span>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSeverity(val)}
                    className={`flex-1 py-2.5 rounded-xl border text-sm font-bold transition-all ${
                      severity === val
                        ? 'bg-rose-500 text-white border-rose-600 shadow-md scale-105'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Accessibility Impact */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-bold text-slate-800">
                  Accessibility Impact: <span className="text-primary font-extrabold">{accessibilityImpact}/5</span>
                </label>
                <span className="text-[11px] font-semibold text-slate-500">
                  {accessibilityImpact === 1 ? 'Affects few' : accessibilityImpact === 3 ? 'Affects specific groups (strollers/seniors)' : 'Blocks vital access for all wheelchairs/blind'}
                </span>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAccessibilityImpact(val)}
                    className={`flex-1 py-2.5 rounded-xl border text-sm font-bold transition-all ${
                      accessibilityImpact === val
                        ? 'bg-amber-500 text-white border-amber-600 shadow-md scale-105'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Location Importance */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-bold text-slate-800">
                  Location Importance: <span className="text-primary font-extrabold">{locationImportance}/5</span>
                </label>
                <span className="text-[11px] font-semibold text-slate-500">
                  {locationImportance === 1 ? 'Quiet alley' : locationImportance === 3 ? 'Local neighborhood street' : 'High transit zone (Hospitals, BTS stations, Schools)'}
                </span>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setLocationImportance(val)}
                    className={`flex-1 py-2.5 rounded-xl border text-sm font-bold transition-all ${
                      locationImportance === val
                        ? 'bg-sky-500 text-white border-sky-600 shadow-md scale-105'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Image Uploader */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
              Obstacle Photograph
            </label>
            {imagePreview ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm animate-fade-in group">
                <img
                  src={imagePreview}
                  alt="Incident upload preview"
                  className="w-full h-56 object-cover object-center"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-900 transition-all border border-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-300 hover:border-primary rounded-2xl p-8 text-center bg-slate-50/50 hover:bg-slate-50 transition-all cursor-pointer relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Upload className="mx-auto h-10 w-10 text-slate-400 group-hover:text-primary mb-3" />
                <span className="block text-xs font-bold text-slate-700">
                  Upload Obstacle Image
                </span>
                <span className="block text-[10px] text-slate-500 mt-1">
                  Drag and drop or tap to browse files
                </span>
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3.5 text-base font-bold text-white shadow-md hover:bg-primary-hover active:scale-[0.98] transition-all gap-2 ${
                isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                  Uploading Assets & Saving Report...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  Submit Accessibility Report
                </>
              )}
            </button>
          </div>
        </form>

        {/* Floating Side Priority Panel */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 opacity-10 bg-grid-white pointer-events-none" />
            
            <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider text-teal-400 mb-4 bg-teal-950/70 border border-teal-800/40 px-2 py-0.5 rounded">
              <Calculator className="h-3.5 w-3.5" />
              Live Impact Analyzer
            </span>

            <div className="text-center py-6">
              <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                Calculated Priority Score
              </span>
              <span className="block text-6xl font-black mt-2 tracking-tight text-white animate-fade-in bg-gradient-to-r from-teal-400 to-sky-400 bg-clip-text text-transparent">
                {livePriorityScore}
              </span>
            </div>

            <div className="border-t border-slate-800 pt-4 space-y-2 text-xs">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-400">Severity Metric</span>
                <span className="text-slate-200">{severity} / 5</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span className="text-slate-400">Accessibility Impact</span>
                <span className="text-slate-200">{accessibilityImpact} / 5</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span className="text-slate-400">Traffic Location Index</span>
                <span className="text-slate-200">{locationImportance} / 5</span>
              </div>
              <div className="flex justify-between font-bold border-t border-slate-800 pt-2 text-white">
                <span>Weight Factor</span>
                <span>x 1 (Initial report)</span>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-slate-950 p-3 border border-slate-800/50 flex gap-2">
              <Info className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
              <span className="text-[10px] text-slate-400 leading-normal">
                Priority score determines ranking on the dashboard. Issues exceeding **60** points are automatically flagged as **High Priority** for city engineering teams.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md p-6 bg-white rounded-3xl border border-slate-100 shadow-2xl text-center glass-panel">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4 shadow-sm">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Report Submitted!
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Thank you for contributing to urban intelligence. Your report has been added to our public database.
            </p>

            <div className="my-6 rounded-2xl bg-slate-50 border border-slate-150 p-4">
              <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                Calculated Priority Score
              </span>
              <span className="block text-4xl font-extrabold text-primary mt-1">
                {livePriorityScore}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowSuccessModal(false);
                  router.push('/map');
                }}
                className="w-full inline-flex items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white hover:bg-primary-hover shadow transition-all gap-1.5"
              >
                View Incident Map
                <ArrowRight className="h-4 w-4" />
              </button>
              {createdId && (
                <button
                  type="button"
                  onClick={() => {
                    setShowSuccessModal(false);
                    router.push(`/reports/${createdId}`);
                  }}
                  className="w-full inline-flex items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 border border-slate-200 transition-all"
                >
                  View Details Page
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
