'use client';

import React from 'react';
import { PublishedSnapshot } from '@/lib/types/schema';
import { ShieldCheck } from 'lucide-react';
import { Reveal } from './Reveal';

interface MethodologyProps {
  snapshot: PublishedSnapshot;
  slug: string;
}

export const Methodology: React.FC<MethodologyProps> = ({ snapshot }) => {
  const { report, period } = snapshot;

  return (
    <section id="methodology" className="report-section">
      <Reveal>
        <div className="sechead flex justify-between gap-4 items-start mb-5">
          <div className="secintro flex gap-3 items-start">
            <span className="secnum font-mono text-xs font-bold text-[var(--purple-ink)] bg-[var(--purple-050)] border border-[var(--purple-100)] rounded-lg px-2 py-1">
              11
            </span>
            <div>
              <h2 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-[var(--text)]">
                Methodology & data quality
              </h2>
              <p className="text-sm text-[var(--text-2)] max-w-3xl">
                Clear definitions so every client-facing KPI can be reconciled to the underlying immutable data source.
              </p>
            </div>
          </div>
          <span className="sectiontag text-[10px] font-extrabold uppercase tracking-wider text-[var(--brand-ink)] bg-[var(--brand-050)] border border-[var(--brand-100)] rounded px-2 py-1">
            Governance
          </span>
        </div>
      </Reveal>

      {/* 4-Column Methodology Grid */}
      <Reveal delay={1}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <div className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
            <b className="block text-[10px] uppercase tracking-wider text-[var(--text-3)] font-bold mb-1">
              Reporting period
            </b>
            <span className="text-xs text-[var(--text)] font-medium leading-relaxed">
              {period?.label || 'Jan–Aug 2026 Flight'} verified across all live dining venue activations.
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
            <b className="block text-[10px] uppercase tracking-wider text-[var(--text-3)] font-bold mb-1">
              Metric handling
            </b>
            <span className="text-xs text-[var(--text)] font-medium leading-relaxed">
              Strict policy: Missing data ≠ zero. Metrics are audited and reconciled against platform API logs.
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
            <b className="block text-[10px] uppercase tracking-wider text-[var(--text-3)] font-bold mb-1">
              Publication snapshot
            </b>
            <span className="text-xs text-[var(--text)] font-medium leading-relaxed">
              Version {report.latest_published_version_id || 'v1.0'} is immutable. Internal draft notes are excluded from client view.
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]">
            <b className="block text-[10px] uppercase tracking-wider text-[var(--text-3)] font-bold mb-1">
              Performance score
            </b>
            <span className="text-xs text-[var(--text)] font-medium leading-relaxed">
              Composite score weighting target attainment (40%), view scale (35%), and engagement efficiency (25%).
            </span>
          </div>
        </div>
      </Reveal>

      {/* Governance Disclaimer Note */}
      <Reveal delay={2}>
        <div className="clientnote p-3.5 border-l-4 border-[var(--purple)] bg-[var(--purple-050)] rounded-r-xl text-xs text-[var(--text-2)] flex items-start gap-2.5 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[var(--purple)] shrink-0 mt-0.5" />
          <div>
            This report is generated from verified TryGC tracking pipelines. All influencer deliverables, view thresholds, and audience engagement actions are certified under agency SLA standards.
          </div>
        </div>
      </Reveal>
    </section>
  );
};
