export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 bg-[var(--bg)]">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[var(--brand)] to-[var(--purple)] flex items-center justify-center text-white font-heading font-black text-sm shadow-lg animate-pulse">
        GC
      </div>
      <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-3)] uppercase tracking-widest">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand)] animate-bounce" />
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--purple)] animate-bounce [animation-delay:120ms]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--ok)] animate-bounce [animation-delay:240ms]" />
        <span className="ml-2">Loading verified snapshot</span>
      </div>
    </div>
  );
}
