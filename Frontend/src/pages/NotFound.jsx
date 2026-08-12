import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HelpCircle, ArrowLeft } from 'lucide-react';

export const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#05060e] px-4">
      <div className="max-w-md w-full glass-panel border border-slate-800 rounded-xl p-8 text-center shadow-2xl space-y-6 page-fade-in">
        <div className="mx-auto p-3.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 w-fit">
          <HelpCircle className="h-8 w-8 animate-bounce" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xl font-bold font-heading text-slate-100">Page Not Found</h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            The page you are looking for doesn't exist, has been moved, or is temporarily unavailable.
          </p>
        </div>

        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-slate-100 rounded-lg text-sm font-semibold shadow-lg smooth-transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Go to Home
        </button>
      </div>
    </div>
  );
};

export default NotFound;
