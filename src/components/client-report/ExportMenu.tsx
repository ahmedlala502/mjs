'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Printer, FileText, Presentation, X } from 'lucide-react';

interface ExportMenuProps {
  slug: string;
  onClose: () => void;
}

/**
 * Export menu — print/PDF, executive deck, and copy-link actions.
 */
export const ExportMenu: React.FC<ExportMenuProps> = ({ slug, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Report link copied to clipboard');
    } catch {
      showToast('Could not copy link');
    }
    onClose();
  };

  const handlePrint = () => {
    window.print();
    onClose();
  };

  return (
    <>
      <div
        ref={ref}
        className="absolute right-0 top-full mt-2 w-64 p-2 bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-xl z-50 animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="flex items-center justify-between px-3 py-1.5">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-3)]">Export & Share</span>
          <button onClick={onClose} className="text-[var(--text-3)] hover:text-[var(--text)]" aria-label="Close export menu">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={handlePrint}
          className="cmd-item"
        >
          <Printer className="w-4 h-4 text-[var(--brand)]" />
          <span className="flex flex-col">
            <span>Print / Save as PDF</span>
            <span className="text-[10px] font-medium opacity-70">Print-optimized layout</span>
          </span>
        </button>

        <a href={`/report/${slug}/presentation`} className="cmd-item" onClick={onClose}>
          <Presentation className="w-4 h-4 text-[var(--purple)]" />
          <span className="flex flex-col">
            <span>Executive Deck Mode</span>
            <span className="text-[10px] font-medium opacity-70">Fullscreen presentation</span>
          </span>
        </a>

        <button onClick={handleCopyLink} className="cmd-item">
          <FileText className="w-4 h-4 text-[var(--info)]" />
          <span className="flex flex-col">
            <span>Copy Report Link</span>
            <span className="text-[10px] font-medium opacity-70">Share the verified URL</span>
          </span>
        </button>
      </div>

      <div className={`toast ${toast ? 'show' : ''}`} role="status">
        {toast}
      </div>
    </>
  );
};
