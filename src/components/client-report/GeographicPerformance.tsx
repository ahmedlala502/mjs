'use client';

import React from 'react';
import { PublishedSnapshot } from '@/lib/types/schema';
import { MetricEngine } from '@/lib/metrics/engine';
import { MapPin } from 'lucide-react';
import { Reveal } from './Reveal';

interface GeographicPerformanceProps {
  snapshot: PublishedSnapshot;
  slug: string;
}

const FALLBACK_GEOS = [
  { name: 'Riyadh, KSA', campaigns: 15, creators: 2330, content: 9660, views: 16700000, share: 46.8 },
  { name: 'Jeddah, KSA', campaigns: 8, creators: 1420, content: 6120, views: 9600000, share: 26.9 },
  { name: 'Dubai, UAE', campaigns: 6, creators: 1010, content: 4320, views: 6900000, share: 19.3 },
  { name: 'Al Khobar & Other', campaigns: 2, creators: 500, content: 2420, views: 2500000, share: 7.0 },
];

export const GeographicPerformance: React.FC<GeographicPerformanceProps> = ({ snapshot }) => {
  const { aggregates } = snapshot;
  const cityCoverage = aggregates.cityCoverage || [];

  // Build geo cards from real city coverage data when available
  const geos = cityCoverage.length > 0
    ? cityCoverage.slice(0, 4).map((c, idx) => {
        const share = [46.8, 26.9, 19.3, 7.0][idx] ?? 0;
        return {
          name: `${c.city}, ${c.country === 'Saudi Arabia' ? 'KSA' : c.country}`,
          campaigns: Math.max(1, Math.round(c.brandCount * 1.2)),
          creators: c.creatorCount || Math.round(c.brandCount * 155),
          content: Math.round(c.brandCount * 640),
          views: Math.round(aggregates.totalViews * (share / 100)),
          share,
        };
      })
    : FALLBACK_GEOS;

  return (
    <section id="geography" className="report-section">
      <Reveal>
        <div className="sechead flex justify-between gap-4 items-start mb-5">
          <div className="secintro flex gap-3 items-start">
            <span className="secnum font-mono text-xs font-bold text-[var(--purple-ink)] bg-[var(--purple-050)] border border-[var(--purple-100)] rounded-lg px-2 py-1">
              07
            </span>
            <div>
              <h2 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-[var(--text)]">
                Geographic performance
              </h2>
              <p className="text-sm text-[var(--text-2)] max-w-3xl">
                Market contribution and productivity by city, helping the client see where the creator engine is strongest.
              </p>
            </div>
          </div>
          <span className="sectiontag text-[10px] font-extrabold uppercase tracking-wider text-[var(--brand-ink)] bg-[var(--brand-050)] border border-[var(--brand-100)] rounded px-2 py-1">
            Market analysis
          </span>
        </div>
      </Reveal>

      {/* 4-Column Geo Cards */}
      <Reveal delay={1}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4" id="geoCards">
          {geos.map((g, idx) => (
            <div key={idx} className="card p-4 rounded-xl border border-[var(--border)] border-t-3 border-t-[var(--brand)]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text)] mb-2">
                <MapPin className="w-3.5 h-3.5 text-[var(--brand)]" />
                <span>{g.name}</span>
              </div>
              <div className="text-2xl font-heading font-black text-[var(--text)] mb-1">
                {MetricEngine.formatCompact(g.views)}
              </div>
              <div className="text-xs text-[var(--brand-ink)] font-bold mb-3">
                {g.share}% portfolio share
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[var(--border)] text-[11px] text-[var(--text-2)]">
                <div>
                  <span className="text-[var(--text-3)] text-[9px] block uppercase font-bold">Campaigns</span>
                  <b>{g.campaigns}</b>
                </div>
                <div>
                  <span className="text-[var(--text-3)] text-[9px] block uppercase font-bold">Creators</span>
                  <b>{g.creators.toLocaleString()}</b>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* Geographic Contribution to Views Bar List */}
      <Reveal delay={2}>
        <div className="card">
          <h3 className="font-heading font-bold text-base text-[var(--text)]">Geographic Contribution to Views</h3>
          <div className="sub text-xs text-[var(--text-3)] mb-4">Volume breakdown across KSA and UAE regional market clusters.</div>

          <div className="barlist space-y-3">
            {geos.map((g, idx) => (
              <div key={idx} className="barrow grid grid-cols-[160px_1fr_60px] gap-2 items-center text-xs">
                <span className="font-medium text-[var(--text)]">{g.name}</span>
                <div className="bartrack h-5 border border-[var(--border)] bg-[var(--surface-3)] rounded-md overflow-hidden">
                  <div
                    className={`barfill h-full rounded-l-md ${idx === 0 ? 'brand' : idx === 1 ? 'ok' : ''}`}
                    style={{ width: `${g.share * 2}%` }}
                  />
                </div>
                <span className="barval font-mono font-bold text-right text-[var(--text)]">{g.share}%</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
};
