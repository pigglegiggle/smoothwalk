import React from 'react';
import { Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-slate-950 text-slate-400 py-12 border-t border-slate-800 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
              <Shield className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-white">Smooth City</span>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider -mt-1 font-medium">
                Infrastructure intelligence
              </span>
            </div>
          </div>
          
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs">
            <span className="hover:text-white transition-colors cursor-pointer">Civic Dashboard</span>
            <span className="hover:text-white transition-colors cursor-pointer">Accessibility Guidelines</span>
            <span className="hover:text-white transition-colors cursor-pointer">API Integration</span>
            <span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span>
          </div>

          <div className="text-center md:text-right text-xs">
            <p className="text-slate-500">
              &copy; {new Date().getFullYear()} Smooth City. All rights reserved.
            </p>
            <p className="mt-1 text-slate-600">
              Empowering cities to be inclusive, mobile, and accessible for everyone.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
