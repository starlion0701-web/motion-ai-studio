import React from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';

export const ToastContainer: React.FC = () => {
  const toasts = useStudioStore((s) => s.toasts);
  const dismiss = useStudioStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-5 bottom-5 z-50 flex flex-col gap-2.5"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          ) : toast.tone === 'warning' ? (
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          ) : toast.tone === 'error' ? (
            <XCircle className="h-4 w-4 text-rose-400" />
          ) : (
            <Info className="h-4 w-4 text-sky-400" />
          );

        return (
          <div
            key={toast.id}
            className="glass-panel pointer-events-auto flex max-w-sm items-center gap-3 rounded-xl px-4 py-3 text-xs text-slate-100 shadow-2xl"
          >
            {icon}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="cursor-pointer text-slate-400 transition-colors hover:text-white"
              aria-label="닫기"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
