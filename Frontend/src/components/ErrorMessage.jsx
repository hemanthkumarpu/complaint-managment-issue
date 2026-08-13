import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './Button';

const ErrorMessage = ({ message, onRetry, className = '' }) => {
  return (
    <div className={`p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-800 dark:text-rose-300 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans ${className}`}>
      <div className="flex items-center gap-3">
        <div className="bg-rose-100 dark:bg-rose-500/20 p-2 rounded-xl shrink-0">
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
        </div>
        <div>
          <h4 className="font-bold text-rose-900 dark:text-rose-200 text-xs md:text-sm">An error occurred</h4>
          <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">{message || 'Unable to load data. Please check your connection.'}</p>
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
