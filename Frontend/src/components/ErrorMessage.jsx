import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './Button';

const ErrorMessage = ({ message, onRetry, className = '' }) => {
  return (
    <div className={`p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex flex-col sm:flex-row items-center justify-between gap-4 ${className}`}>
      <div className="flex items-center gap-3">
        <div className="bg-rose-100 p-2 rounded-lg shrink-0">
          <AlertCircle className="w-5 h-5 text-rose-600" />
        </div>
        <div>
          <h4 className="font-semibold text-rose-900 text-sm">An error occurred</h4>
          <p className="text-xs text-rose-700 mt-0.5">{message || 'Unable to load data. Please check your connection.'}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          variant="danger"
          size="sm"
          onClick={onRetry}
          icon={RefreshCw}
          className="w-full sm:w-auto"
        >
          Try Again
        </Button>
      )}
    </div>
  );
};

export default ErrorMessage;
