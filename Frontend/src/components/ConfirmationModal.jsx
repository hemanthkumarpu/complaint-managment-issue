import React from 'react';
import { X, AlertTriangle, AlertCircle, Info, CheckCircle2 } from 'lucide-react';

const typeConfig = {
  danger: {
    icon: AlertCircle,
    iconColor: 'text-red-400',
    iconBg: 'bg-red-500/10 border-red-500/20',
    confirmBtn: 'bg-red-600 hover:bg-red-500 shadow-red-600/10',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-amber-400',
    iconBg: 'bg-amber-500/10 border-amber-500/20',
    confirmBtn: 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/10',
  },
  info: {
    icon: Info,
    iconColor: 'text-indigo-400',
    iconBg: 'bg-indigo-500/10 border-indigo-500/20',
    confirmBtn: 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/10',
  },
  success: {
    icon: CheckCircle2,
    iconColor: 'text-emerald-400',
    iconBg: 'bg-emerald-500/10 border-emerald-500/20',
    confirmBtn: 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/10',
  },
};

export const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning',
}) => {
  if (!isOpen) return null;

  const config = typeConfig[type] || typeConfig.warning;
  const Icon = config.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Box */}
      <div className="relative glass-panel border border-slate-800 rounded-xl max-w-sm w-full p-6 shadow-2xl z-10 page-fade-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-white/5 smooth-transition"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center gap-4">
          <div className={`p-3 rounded-full border ${config.iconBg} ${config.iconColor}`}>
            <Icon className="h-6 w-6" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-lg font-bold tracking-wide text-slate-100">{title}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">{message}</p>
          </div>

          <div className="flex items-center justify-center gap-2.5 w-full mt-4 pt-4 border-t border-slate-850">
            <button
              onClick={onClose}
              className="flex-1 py-2 text-sm text-slate-400 hover:text-slate-200 border border-slate-800 rounded-lg hover:bg-white/5 font-medium smooth-transition"
            >
              {cancelText}
            </button>
            <button
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className={`flex-1 py-2 text-sm text-slate-100 rounded-lg font-medium shadow-lg smooth-transition ${config.confirmBtn}`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
