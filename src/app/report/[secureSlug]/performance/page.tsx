import React from 'react';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { PerformanceCharts } from '@/components/client-report/PerformanceCharts';
import { ContentPerformance } from '@/components/client-report/ContentPerformance';
import { GeographicPerformance } from '@/components/client-report/GeographicPerformance';
import { TrendingUp } from 'lucide-react';

interface PerformancePageProps {
  params: Promise<{ secureSlug: string }>;
}

export default async function PerformancePage({ params }: PerformancePageProps) {
  const { secureSlug } = await params;
  const result = ClientReportResolver.resolvePublishedReport(secureSlug);

  if (result.status !== 'ok' || !result.snapshot) {
    notFound();
  }

  // Fast optimized snapshot
  const snapshot = ClientReportResolver.getOptimizedSnapshot(result.snapshot, 24, 24);

  return (
    <div className="shell py-10 space-y-12">
      <div className="border-b border-[var(--border)] pb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--purple-ink)] uppercase tracking-wider mb-2">
          <TrendingUp className="w-4 h-4 text-[var(--purple)]" />
          <span>Macro Trajectory & Channel Dynamics</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-black text-[var(--text)] tracking-tight">
          Portfolio Performance Dynamics
        </h1>
        <p className="text-sm text-[var(--text-2)] max-w-3xl mt-2 leading-relaxed font-normal">
          Comprehensive breakdown of creator channel share, creative format velocities, and geographic market coverage across the {snapshot.client.name} portfolio.
        </p>
      </div>

      <PerformanceCharts snapshot={snapshot} />
      <ContentPerformance snapshot={snapshot} slug={secureSlug} />
      <GeographicPerformance snapshot={snapshot} slug={secureSlug} />
    </div>
  );
}
