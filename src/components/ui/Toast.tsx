import React, { useEffect, useState } from 'react';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

const toastStyles = {
  success: {
    bg: 'bg-green-900/90 border-green-500',
    icon: '✓',
    iconBg: 'bg-green-500',
  },
  error: {
    bg: 'bg-red-900/90 border-red-500',
    icon: '✕',
    iconBg: 'bg-red-500',
  },
  info: {
    bg: 'bg-blue-900/90 border-blue-500',
    icon: 'ℹ',
    iconBg: 'bg-blue-500',
  },
  warning: {
    bg: 'bg-amber-900/90 border-amber-500',
    icon: '⚠',
    iconBg: 'bg-amber-500',
  },
};

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: () => void }): React.JSX.Element {
  const [isExiting, setIsExiting] = useState(false);
  const style = toastStyles[toast.type];
  const duration = toast.duration ?? 4000;

  useEffect(() => {
    const exitTimer = setTimeout(() => setIsExiting(true), duration - 300);
    const removeTimer = setTimeout(onRemove, duration);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
    };
  }, [duration, onRemove]);

  return (
    <div
      className={`
        flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg backdrop-blur-sm
        transform transition-all duration-300 ease-out
        ${style.bg}
        ${isExiting ? 'opacity-0 translate-x-full' : 'opacity-100 translate-x-0'}
      `}
    >
      <span
        className={`w-6 h-6 rounded-full ${style.iconBg} flex items-center justify-center text-white text-sm font-bold`}
      >
        {style.icon}
      </span>
      <p className="text-white text-sm flex-1">{toast.message}</p>
      <button
        onClick={() => {
          setIsExiting(true);
          setTimeout(onRemove, 300);
        }}
        className="text-white/60 hover:text-white transition-colors"
        aria-label="Dismiss"
      >
        ✕
      </button>
    </div>
  );
}

/**
 * Toast notification container - renders in bottom-right corner
 */
export function ToastContainer({ toasts, onRemove }: ToastContainerProps): React.JSX.Element {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onRemove={() => onRemove(toast.id)} />
      ))}
    </div>
  );
}

export default ToastContainer;
