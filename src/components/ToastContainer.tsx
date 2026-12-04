'use client';

import type { ToastItem } from '@/lib/types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div
      id="toast-container"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-charcoal text-white border border-goldVolt/60 rounded-2xl p-4 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold text-goldVolt">{toast.title}</div>
              <div className="text-xs text-gray-300 mt-0.5">{toast.msg}</div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-xs text-gray-400 hover:text-white"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
