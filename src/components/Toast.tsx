import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-lg border border-ink/10 bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg transition-all duration-200 ${
        message
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-2 opacity-0'
      }`}
    >
      <Check className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
