'use client';

import { useEffect } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Report surface error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-6 text-center bg-[var(--bg)]">
      <div className="w-16 h-16 rounded-2xl bg-[var(--warn-050)] border border-[var(--warn-100)] flex items-center justify-center">
        <AlertTriangle className="w-8 h-8 text-[var(--warn)]" />
      </div>
      <div>
        <h1 className="text-3xl font-heading font-black text-[var(--text)] tracking-tight">Something went wrong</h1>
        <p className="text-sm text-[var(--text-2)] max-w-md mt-2 leading-relaxed">
          The report surface hit an unexpected error. The verified snapshot remains intact — retry to continue.
        </p>
      </div>
      <button onClick={reset} className="btn pri inline-flex items-center gap-2">
        <RotateCcw className="w-4 h-4" />
        <span>Retry</span>
      </button>
    </div>
  );
}
