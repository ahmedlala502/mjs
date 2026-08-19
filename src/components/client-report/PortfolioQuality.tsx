'use client';

import React from 'react';
import { PublishedSnapshot } from '@/lib/types/schema';
import { MetricEngine } from '@/lib/metrics/engine';
import { Reveal } from './Reveal';

interface PortfolioQualityProps {
  snapshot: PublishedSnapshot;
  slug: string;
}

export const PortfolioQuality: React.FC<PortfolioQualityProps> = ({ snapshot }) => {
  const { brands } = snapshot;

  const brandViews = brands.map(b => b.metrics?.views || 0);
  const p = MetricEngine.percentiles(brandViews);
  const top3Share = MetricEngine.concentrationShare(brandViews, 3 / Math.max(brands.length, 1));
  const topBrands = [...brands].sort((a, b) => (b.metrics?.views || 0) - (a.metrics?.views || 0)).slice(0, 3);

  const dist = [
    { label: 'Top 10%', value: p.p90 },
    { label: 'Top 25%', value: p.p75 },
    { label: 'Median', value: p.median },
    { label: 'P25', value: p.p25 },
    { label: 'P10', value: p.p10 },
  ];

  return (
    <section id="portfolio" className="report-section">
      <Reveal>
        <div className="sechead flex justify-between gap-4 items-start mb-5">
          <div className="secintro flex gap-3 items-start">
            <span className="secnum font-mono text-xs font-bold text-[var(--purple-ink)] bg-[var(--purple-050)] border border-[var(--purple-100)] rounded-lg px-2 py-1">
              09
            </span>
            <div>
              <h2 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-[var(--text)]">
                Portfolio quality & dependency
              </h2>
              <p className="text-sm text-[var(--text-2)] max-w-3xl">
                Go beyond totals: understand concentration, median performance, outliers and whether results are balanced across brands.
              </p>
            </div>
          </div>
          <span className="sectiontag text-[10px] font-extrabold uppercase tracking-wider text-[var(--brand-ink)] bg-[var(--brand-050)] border border-[var(--brand-100)] rounded px-2 py-1">
            Quality diagnostics
          </span>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Card: Brand Performance Distribution */}
        <Reveal delay={1}>
          <div className="card">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">Brand Performance Distribution</h3>
            <div className="sub text-xs text-[var(--text-3)] mb-4">View volume distribution across portfolio brands (Millions).</div>

            <div className="dist grid grid-cols-5 gap-2 mb-4">
              {dist.map(d => (
                <div key={d.label} className="d p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-center">
                  <b className="text-sm font-bold font-mono text-[var(--text)]">{MetricEngine.formatCompact(d.value)}</b>
                  <span className="text-[8.5px] uppercase tracking-wider text-[var(--text-3)] font-bold">{d.label}</span>
                </div>
              ))}
            </div>

            <div className="insight brand p-3 rounded-xl border-l-4 border-[var(--brand)] bg-[var(--brand-050)] text-xs">
              <h4 className="font-bold text-xs text-[var(--text)] mb-1">Portfolio Concentration</h4>
              <p>
                Top 3 brands ({topBrands.map(b => b.name).join(', ')}) contribute {top3Share}% of total portfolio views. Healthy mid-tier brands provide strong base stability without excessive single-brand risk.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Right Card: Brand Scale vs Performance Matrix */}
        <Reveal delay={2}>
          <div className="card">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">Brand Scale vs Performance Matrix</h3>
            <div className="sub text-xs text-[var(--text-3)] mb-3">Bubble position uses creator activations for scale and performance score for quality.</div>

            <div className="matrix relative h-[280px] border border-[var(--border)] rounded-xl overflow-hidden">
              <span className="quad q1 font-bold text-[9px] text-[var(--ok)]">High scale / high performance</span>
              <span className="quad q2 font-bold text-[9px] text-[var(--purple-ink)]">High quality / smaller scale</span>
              <span className="quad q3 font-bold text-[9px] text-[var(--text-3)]">Low scale / low performance</span>
              <span className="quad q4 font-bold text-[9px] text-[var(--warn)]">Scale / optimize quality</span>

              <span className="axis x">Activation Scale →</span>
              <span className="axis y">Performance Score →</span>

              {brands.slice(0, 8).map((b, i) => {
                const maxCreators = Math.max(...brands.map(x => x.metrics?.uniqueCreators || 1), 1);
                const maxViews = Math.max(...brands.map(x => x.metrics?.views || 1), 1);
                const xPos = 18 + ((b.metrics?.uniqueCreators || 1) / maxCreators) * 64;
                const yPos = 72 - ((b.metrics?.views || 0) / maxViews) * 54;
                const isBrand = i % 2 === 0;

                return (
                  <div
                    key={b.id}
                    className={`bubble ${isBrand ? 'brand' : ''}`}
                    style={{ left: `${xPos}%`, top: `${yPos}%` }}
                    title={`${b.name} — ${MetricEngine.formatCompact(b.metrics?.views || 0)} views`}
                  >
                    <span className="truncate max-w-[32px]">{b.name.split(' ')[0]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
