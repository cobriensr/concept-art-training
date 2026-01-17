import React from 'react';

interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
  submessage?: string;
}

/**
 * Full-screen loading overlay with spinner and status messages
 */
export function LoadingOverlay({
  isLoading,
  message = 'Processing...',
  submessage,
}: LoadingOverlayProps): React.JSX.Element | null {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm">
      <div className="bg-slate-800 rounded-2xl p-8 shadow-2xl border border-slate-700 max-w-md mx-4 text-center">
        {/* Spinner */}
        <div className="relative w-16 h-16 mx-auto mb-6">
          <div className="absolute inset-0 border-4 border-slate-600 rounded-full" />
          <div className="absolute inset-0 border-4 border-transparent border-t-indigo-500 rounded-full animate-spin" />
          <div
            className="absolute inset-2 border-4 border-transparent border-t-purple-500 rounded-full animate-spin"
            style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}
          />
        </div>

        {/* Message */}
        <h3 className="text-xl font-semibold text-white mb-2">{message}</h3>

        {/* Submessage */}
        {submessage && <p className="text-slate-400 text-sm">{submessage}</p>}

        {/* Animated dots */}
        <div className="flex justify-center gap-1 mt-4">
          <span
            className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"
            style={{ animationDelay: '150ms' }}
          />
          <span
            className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"
            style={{ animationDelay: '300ms' }}
          />
        </div>
      </div>
    </div>
  );
}

export default LoadingOverlay;
