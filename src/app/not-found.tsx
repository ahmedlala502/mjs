import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-6 text-center bg-[var(--bg)]">
      <div className="w-16 h-16 rounded-2xl bg-[var(--bad-050)] border border-[var(--bad-100)] flex items-center justify-center">
        <ShieldAlert className="w-8 h-8 text-[var(--bad)]" />
      </div>
      <div>
        <h1 className="text-3xl font-heading font-black text-[var(--text)] tracking-tight">Report not found</h1>
        <p className="text-sm text-[var(--text-2)] max-w-md mt-2 leading-relaxed">
          This report is either unpublished, in private draft, or the secure link has expired. Client reports are only visible after passing the immutable publication contract.
        </p>
      </div>
      <Link
        href="/"
        className="btn pri inline-flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to TryGC Home</span>
      </Link>
    </div>
  );
}
