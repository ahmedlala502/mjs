import React from 'react';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { InsightsFeed } from '@/components/client-report/InsightsFeed';
import { Lightbulb } from 'lucide-react';

interface InsightsPageProps {
  params: Promise<{ secureSlug: string }>;
}

export default async function InsightsPage({ params }: InsightsPageProps) {
  const { secureSlug } = await params;
  const result = ClientReportResolver.resolvePublishedReport(secureSlug);

  if (result.status !== 'ok' || !result.snapshot) {
    notFound();
  }

  const snapshot = ClientReportResolver.getOptimizedSnapshot(result.snapshot, 24, 24);

  return (
    <div className="shell py-10 space-y-8">
      <div className="border-b border-[var(--border)] pb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--brand-ink)] uppercase tracking-wider mb-2">
          <Lightbulb className="w-4 h-4 text-[var(--brand)]" />
          <span>Strategic Executive Guidance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-black text-[var(--text)] tracking-tight">
          Performance Insights & Strategic Recommendations
        </h1>
        <p className="text-sm text-[var(--text-2)] max-w-3xl mt-2 leading-relaxed font-normal">
          Approved strategic takeaways, format velocities, and geographic expansion observations verified against the complete MJS operational dataset.
        </p>
      </div>

      <InsightsFeed snapshot={snapshot} slug={secureSlug} />
    </div>
  );
}
