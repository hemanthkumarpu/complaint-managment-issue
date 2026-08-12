import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const BackButton = ({
  to = '/dashboard',
  label = 'Back to Dashboard',
  onClick,
  className = ''
}) => {
  const navigate = useNavigate();

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    } else if (to === -1) {
      navigate(-1);
    } else {
      navigate(to);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-indigo-500/50 text-slate-300 hover:text-white text-xs font-bold transition-all duration-300 shadow-md shadow-indigo-950/20 hover:shadow-indigo-500/10 cursor-pointer group backdrop-blur-md ${className}`}
    >
      <span className="p-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:-translate-x-0.5 transition-all duration-200">
        <ArrowLeft className="w-3.5 h-3.5" />
      </span>
      <span className="tracking-wide">{label}</span>
    </button>
  );
};

export default BackButton;
