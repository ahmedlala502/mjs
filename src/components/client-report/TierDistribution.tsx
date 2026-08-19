'use client';

import React from 'react';
import { PublishedSnapshot } from '@/lib/types/schema';
import { MetricEngine } from '@/lib/metrics/engine';

interface TierDistributionProps {
  snapshot: PublishedSnapshot;
}

const TIER_ORDER = ['Mega', 'Macro', 'Mid', 'Micro', 'Nano'];

/**
 * Creator tier distribution — segmented rail + stat chips.
 */
export const TierDistribution: React.FC<TierDistributionProps> = ({ snapshot }) => {
  const tiers = snapshot.aggregates.tierDistribution || [];
  const total = tiers.reduce((sum, t) => sum + t.count, 0) || 1;

  const ordered = TIER_ORDER
    .map(tier => tiers.find(t => t.tier === tier))
    .filter((t): t is { tier: string; count: number; percentage: number } => Boolean(t));

  return (
    <div className="space-y-4">
      <div className="rail" role="img" aria-label="Creator tier distribution">
        {ordered.map(t => (
          <span
            key={t.tier}
            className={`tier-${t.tier.toLowerCase()}`}
            style={{ width: `${t.percentage}%` }}
            title={`${t.tier}: ${t.count.toLocaleString()} creators (${t.percentage}%)`}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {ordered.map(t => (
          <div key={t.tier} className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-center">
            <div className="text-sm font-heading font-black text-[var(--text)] font-mono">
              {MetricEngine.formatCompact(t.count)}
            </div>
            <div className="text-[9px] font-extrabold uppercase tracking-wider text-[var(--text-3)]">
              {t.tier} · {t.percentage}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
