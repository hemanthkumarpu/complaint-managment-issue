import React from 'react';
import { Outlet } from 'react-router-dom';
import { ShieldCheck, MessageSquare, Activity, Award } from 'lucide-react';

const AuthLayout = () => {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 font-sans">
      {/* Brand Side (Desktop Only) */}
      <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-tr from-primary-900 via-primary-800 to-indigo-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        {/* Top Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="bg-white/10 p-2 rounded-xl backdrop-blur-md border border-white/20">
            <ShieldCheck className="w-8 h-8 text-primary-200" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">Antigravity</span>
            <span className="text-xs block text-primary-200 uppercase tracking-widest font-semibold">Support Portal</span>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="relative z-10 my-auto py-12">
          <h1 className="text-4xl font-extrabold leading-tight mb-6">
            Resolve Issues. <br />
            Improve Campus Life.
          </h1>
          <p className="text-primary-200 text-lg mb-8 max-w-md">
            Submit, track, and collaborate on resolved complaints directly with administrative officers. Designed for absolute transparency.
          </p>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="bg-white/10 p-2 rounded-lg mt-1">
                <MessageSquare className="w-5 h-5 text-primary-300" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Direct Comments</h3>
                <p className="text-sm text-primary-200">Communicate with staff inside active issue threads.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-white/10 p-2 rounded-lg mt-1">
                <Activity className="w-5 h-5 text-primary-300" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Live Status Workflows</h3>
                <p className="text-sm text-primary-200">Watch your ticket transition from Pending to Resolved in real-time.</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-white/10 p-2 rounded-lg mt-1">
                <Award className="w-5 h-5 text-primary-300" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Reopen Guarantee</h3>
                <p className="text-sm text-primary-200">Reject unsatisfactory resolutions to reopen investigation instantly.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-primary-300 border-t border-white/10 pt-4 flex justify-between">
          <span>© 2026 Antigravity Systems Inc.</span>
          <span>Terms & Privacy</span>
        </div>
      </div>

      {/* Form Side */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-100 p-8 border border-slate-100 relative overflow-hidden transition-all-custom">
          {/* Subtle Accent Glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-primary-500 to-indigo-500 rounded-b-full"></div>
          
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
