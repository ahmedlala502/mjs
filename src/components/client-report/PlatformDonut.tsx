'use client';

import React from 'react';
import { PublishedSnapshot } from '@/lib/types/schema';
import { MetricEngine } from '@/lib/metrics/engine';

interface PlatformDonutProps {
  snapshot: PublishedSnapshot;
}

const PLATFORM_COLORS: Record<string, string> = {
  instagram: '#E1306C',
  tiktok: '#25F4EE',
  snapchat: '#FFB800',
  youtube: '#FF0000',
  threads: '#4A4A4A',
  facebook: '#1877F2',
  twitter: '#1D9BF0',
};

/**
 * Platform share donut with legend — pure CSS conic-gradient, zero chart libs.
 */
export const PlatformDonut: React.FC<PlatformDonutProps> = ({ snapshot }) => {
  const share = snapshot.aggregates.platformShare || [];
  const total = share.reduce((sum, p) => sum + p.count, 0) || 1;

  const segments: { platform: string; percentage: number; color: string; start: number }[] = [];
  let cursor = 0;
  for (const p of share) {
    const pct = (p.count / total) * 100;
    segments.push({
      platform: p.platform,
      percentage: pct,
      color: PLATFORM_COLORS[p.platform.toLowerCase()] || 'var(--purple)',
      start: cursor,
    });
    cursor += pct;
  }

  const gradient = segments.length > 0
    ? segments.map(s => `${s.color} ${s.start.toFixed(2)}% ${(s.start + s.percentage).toFixed(2)}%`).join(', ')
    : 'var(--surface-3) 0% 100%';

  const top = share[0];

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div
        className="donut shrink-0"
        style={{ background: `conic-gradient(${gradient})` }}
        role="img"
        aria-label="Platform share distribution"
      >
        <div className="donut-center">
          <div className="text-2xl font-heading font-black text-[var(--text)] leading-none">
            {top ? `${top.percentage}%` : '—'}
          </div>
          <div className="text-[9px] font-extrabold uppercase tracking-wider text-[var(--text-3)] mt-1">
            {top?.platform || 'Platform'}
          </div>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {segments.map(s => (
          <div key={s.platform} className="flex items-center gap-2.5 text-xs">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ background: s.color }}
            />
            <span className="font-bold text-[var(--text)] w-24 truncate">{s.platform}</span>
            <div className="flex-1 h-2 rounded-full bg-[var(--surface-3)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${s.percentage}%`, background: s.color }}
              />
            </div>
            <span className="font-mono font-bold text-[var(--text-2)] w-20 text-right">
              {MetricEngine.formatCompact(s.percentage > 0 ? Math.round((s.percentage / 100) * total) : 0)} · {s.percentage.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
