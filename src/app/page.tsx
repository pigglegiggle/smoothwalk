import React from 'react';
import Link from 'next/link';
import { 
  AlertTriangle, 
  MapPin, 
  Users, 
  Eye, 
  Baby, 
  Activity, 
  ChevronRight, 
  ShieldCheck, 
  Building2, 
  Layers 
} from 'lucide-react';

export default function LandingPage() {
  const impacts = [
    {
      title: 'Elderly People',
      description: 'Provides awareness on broken pavements, lack of seating, and steep overpass steps that make walking exhausting or hazardous.',
      icon: Activity,
      color: 'from-emerald-500/20 to-teal-500/20 text-teal-700',
    },
    {
      title: 'Wheelchair Users',
      description: 'Documents steep gradients, narrow pathways, missing curb cuts, and motorbikes or street vendors blocking wheelchair paths.',
      icon: Users,
      color: 'from-blue-500/20 to-sky-500/20 text-sky-700',
    },
    {
      title: 'Visually Impaired',
      description: 'Highlights broken tactile tiles, unexpected obstacles on the ground, or low-hanging objects that affect blind pedestrians.',
      icon: Eye,
      color: 'from-amber-500/20 to-orange-500/20 text-amber-700',
    },
    {
      title: 'Parents with Strollers',
      description: 'Identifies missing ramps, flooding, high curbs, and blocked paths that force parents to carry heavy strollers into traffic.',
      icon: Baby,
      color: 'from-rose-500/20 to-pink-500/20 text-rose-700',
    },
    {
      title: 'Everyday Pedestrians',
      description: 'Collects reports on poor street lighting, open storm drains, and unsafe crossings that jeopardize safety for all citizens.',
      icon: AlertTriangle,
      color: 'from-slate-500/20 to-slate-600/20 text-slate-700',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-slate-100/50 to-background py-20 lg:py-28">
        {/* Background Decorative Blobs */}
        <div className="absolute top-0 right-1/4 h-[350px] w-[350px] rounded-full bg-teal-100/40 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-1/4 h-[300px] w-[300px] rounded-full bg-sky-100/40 blur-3xl pointer-events-none" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">
              {/* Product Badge */}
              <div className="mx-auto lg:mx-0 mb-6 inline-flex items-center gap-1.5 rounded-full bg-teal-100/70 px-4 py-1.5 text-xs font-semibold tracking-wide text-primary shadow-sm border border-teal-200/50 animate-pulse-slow">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Infrastructure intelligence for accessible cities</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-none">
                Smooth <span className="text-primary bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">City</span>
              </h1>
              
              <p className="mt-6 text-lg sm:text-xl text-slate-600 font-medium leading-relaxed max-w-xl mx-auto lg:mx-0">
                A crowdsourced map of urban obstacles, helping cities become safer, highly traversable, and fully accessible for everyone.
              </p>

              <div className="mt-10 flex flex-wrap gap-4 justify-center lg:justify-start">
                <Link
                  href="/report"
                  className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-white shadow-md hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all gap-2"
                >
                  <AlertTriangle className="h-5 w-5" />
                  Report an Obstacle
                </Link>
                <Link
                  href="/map"
                  className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3.5 text-base font-semibold text-slate-700 shadow-sm border border-slate-200 hover:bg-slate-50 hover:text-foreground hover:scale-[1.02] active:scale-[0.98] transition-all gap-2"
                >
                  <MapPin className="h-5 w-5" />
                  View Incident Map
                </Link>
              </div>

              {/* Quick Stats Grid */}
              <div className="mt-12 grid grid-cols-3 gap-4 border-t border-slate-200/70 pt-8 max-w-lg mx-auto lg:mx-0">
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900">100%</p>
                  <p className="text-xs text-slate-500 font-medium mt-1">Crowdsourced</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900">Real-Time</p>
                  <p className="text-xs text-slate-500 font-medium mt-1">Status Tracking</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900">Priority</p>
                  <p className="text-xs text-slate-500 font-medium mt-1">Score Matrix</p>
                </div>
              </div>
            </div>

            {/* Right Illustration Column */}
            <div className="lg:col-span-5 flex justify-center items-center">
              <div className="relative w-full max-w-md p-6 bg-white rounded-3xl shadow-xl border border-slate-100/80 glass-panel">
                {/* Floating design elements simulating map UI */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-red-500 animate-ping" />
                    <span className="text-xs font-bold text-slate-800 tracking-tight">Active Obstacle Feed</span>
                  </div>
                  <span className="text-[10px] bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded-full">Bangkok</span>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100/50 transition-colors border border-slate-100">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600 font-semibold text-xs">
                      5/5
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800">Dangerous Steep Ramp</span>
                      <span className="text-[10px] text-slate-500 mt-0.5">BTS Siam Exit • Impact: Wheelchair Users</span>
                    </div>
                  </div>
                  <div className="flex gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100/50 transition-colors border border-slate-100">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600 font-semibold text-xs">
                      4/5
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800">Broken Sidewalk Cavity</span>
                      <span className="text-[10px] text-slate-500 mt-0.5">Asoke Road Bus Shelter • Impact: Visually Impaired</span>
                    </div>
                  </div>
                  <div className="flex gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100/50 transition-colors border border-slate-100">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600 font-semibold text-xs">
                      4/5
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800">Motorbike Walkway Obstruction</span>
                      <span className="text-[10px] text-slate-500 mt-0.5">Rama IV Road • Impact: Elderly Patients</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 text-center">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover transition-colors"
                  >
                    Explore Dashboard Analytics
                    <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Problem Section */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-xs font-bold uppercase tracking-widest text-primary">The Invisible Barrier</h2>
            <p className="mt-3 text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">
              Small obstacles create complete social isolation.
            </p>
            <p className="mt-6 text-lg text-slate-600 leading-relaxed font-medium">
              For healthy individuals, a broken tile, a parked motorcycle, or a high step is a minor annoyance. For an elderly senior or a wheelchair user, these small hurdles act as absolute blockades—making essential visits to the hospital, market, or public transit impossible.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-primary">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">Safety Hazards</h3>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                Open drains, steep ramps, and damaged sidewalks regularly cause severe falls and injuries to vulnerable pedestrians.
              </p>
            </div>
            
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-primary">
                <Building2 className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">Forced Danger</h3>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                Walkway blockages force stroller-pushers and wheelchair users to steer directly into high-speed lanes alongside cars.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-primary">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">City Blind Spot</h3>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                Municipal councils lack the micro-level granular data needed to discover where accessibility barriers are located.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How It Works Section */}
      <section className="py-20 bg-slate-50 border-y border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-secondary">Mapping Engine</h2>
            <p className="mt-3 text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">
              Turn complaints into actionable intelligence
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center bg-white p-8 rounded-2xl shadow-sm border border-slate-200/50">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-900 font-extrabold text-xl shadow-inner mb-6">
                1
              </div>
              <h3 className="text-lg font-bold text-slate-900">Document the Obstacle</h3>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                Submit an accessibility barrier, select its category (broken sidewalk, bad ramp, poor lighting), and upload an image to Supabase Storage.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center bg-white p-8 rounded-2xl shadow-sm border border-slate-200/50">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-900 font-extrabold text-xl shadow-inner mb-6">
                2
              </div>
              <h3 className="text-lg font-bold text-slate-900">Pin the Location</h3>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                Mark the exact geographical spot on the map and write the neighborhood details so utility crews know precisely where to inspect.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center bg-white p-8 rounded-2xl shadow-sm border border-slate-200/50">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-900 font-extrabold text-xl shadow-inner mb-6">
                3
              </div>
              <h3 className="text-lg font-bold text-slate-900">Calculate Priority</h3>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                The platform computes a dynamic **Priority Score** based on severity, impact, and local traffic importance, pointing officials to what to fix first.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Impact Section */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-primary">Inclusion Target</h2>
            <p className="mt-3 text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">
              Who we are building for
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {impacts.map((imp, idx) => {
              const Icon = imp.icon;
              return (
                <div 
                  key={idx} 
                  className="flex flex-col p-6 rounded-2xl bg-slate-50 hover:bg-white hover:shadow-lg hover:scale-[1.03] transition-all duration-300 border border-slate-100 group"
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${imp.color} mb-5 group-hover:scale-110 transition-transform`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{imp.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{imp.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. CTA Banner Section */}
      <section className="bg-slate-900 py-16 sm:py-20 relative overflow-hidden border-t border-slate-800">
        <div className="absolute inset-0 opacity-10 bg-grid-white pointer-events-none" />
        <div className="absolute -top-12 -left-12 h-64 w-64 bg-teal-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 -right-12 h-64 w-64 bg-sky-500/10 rounded-full blur-3xl" />

        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Ready to make your neighborhood safer and fully mobile?
          </h2>
          <p className="mt-4 text-base text-slate-400 max-w-xl mx-auto font-medium">
            Be the eyes of the city. Report broken sidewalks, inaccessible bus stops, and steep ramps in under 2 minutes. No account required.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              href="/report"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-white shadow-md hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all gap-2"
            >
              <AlertTriangle className="h-5 w-5" />
              File an Incident
            </Link>
            <Link
              href="/map"
              className="inline-flex items-center justify-center rounded-xl bg-slate-800 px-6 py-3.5 text-base font-semibold text-slate-300 hover:bg-slate-700 hover:text-white hover:scale-[1.02] active:scale-[0.98] transition-all gap-2"
            >
              Explore Map
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
