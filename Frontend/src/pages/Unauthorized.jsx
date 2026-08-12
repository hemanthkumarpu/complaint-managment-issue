import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Unauthorized = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGoBack = () => {
    if (!user) {
      navigate('/login');
    } else if (user.role === 'ADMIN') {
      navigate('/admin/dashboard');
    } else if (user.role === 'STAFF') {
      navigate('/staff/dashboard');
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#05060e] px-4">
      <div className="max-w-md w-full glass-panel border border-slate-800 rounded-xl p-8 text-center shadow-2xl space-y-6 page-fade-in">
        <div className="mx-auto p-3.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 w-fit glow-critical">
          <ShieldAlert className="h-8 w-8" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xl font-bold font-heading text-slate-100">Access Restricted</h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            You do not have permission to view this resource. Your account role does not possess the correct privileges.
          </p>
        </div>

        <button
          onClick={handleGoBack}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-slate-100 rounded-lg text-sm font-semibold shadow-lg smooth-transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Dashboard
        </button>
      </div>
    </div>
  );
};

export default Unauthorized;
