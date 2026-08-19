'use client';

import React from 'react';
import { PublishedSnapshot } from '@/lib/types/schema';
import { MetricEngine } from '@/lib/metrics/engine';
import { AnimatedCounter } from './AnimatedCounter';
import { Reveal } from './Reveal';
import { Eye, Radio, Users, MessageSquare, TrendingUp, Sparkles } from 'lucide-react';

interface ExecutiveSummaryProps {
  snapshot: PublishedSnapshot;
}

/**
 * Executive summary band — animated headline KPIs with momentum context.
 */
export const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({ snapshot }) => {
  const { aggregates, monthlyTrends } = snapshot;

  const trends = monthlyTrends && monthlyTrends.length > 0 ? monthlyTrends : aggregates.monthlyTrends || [];
  const first = trends[0];
  const last = trends[trends.length - 1];
  const growth = first && last && first.deliverables > 0
    ? Math.round(((last.deliverables - first.deliverables) / first.deliverables) * 100)
    : null;

  const kpis = [
    {
      label: 'Verified Views',
      value: aggregates.totalViews,
      icon: Eye,
      accent: 'var(--purple)',
      sub: 'Total portfolio consumption',
    },
    {
      label: 'Audience Reach',
      value: aggregates.totalReach,
      icon: Radio,
      accent: 'var(--brand)',
      sub: 'Verified unique reach',
    },
    {
      label: 'Unique Creators',
      value: aggregates.uniqueCreators,
      icon: Users,
      accent: 'var(--info)',
      sub: 'Verified talent base',
    },
    {
      label: 'Engagements',
      value: aggregates.totalEngagements,
      icon: MessageSquare,
      accent: 'var(--ok)',
      sub: `${aggregates.avgEngagementRate.toFixed(2)}% average ER`,
    },
  ];

  return (
    <Reveal>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpis.map(kpi => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="kpi">
              <div className="flex items-center justify-between">
                <span className="kpi-label">{kpi.label}</span>
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: 'var(--surface-3)', color: kpi.accent }}
                >
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="kpi-val">
                <AnimatedCounter value={kpi.value} />
              </div>
              <div className="kpi-sub">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {growth !== null && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-full bg-[var(--ok-050)] text-[var(--ok)] border border-[var(--ok-100)]">
            <TrendingUp className="w-3.5 h-3.5" />
            +{growth}% media velocity across the flight
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-full bg-[var(--purple-050)] text-[var(--purple-ink)] border border-[var(--purple-100)]">
            <Sparkles className="w-3.5 h-3.5" />
            {trends.length} months of continuous delivery
          </span>
          <span className="text-xs font-semibold text-[var(--text-3)]">
            Peak month: {last ? `${last.month} · ${MetricEngine.formatCompact(last.deliverables)} deliverables` : '—'}
          </span>
        </div>
      )}
    </Reveal>
  );
};
