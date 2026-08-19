import React from 'react';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { ComparisonMatrix } from '@/components/client-report/ComparisonMatrix';
import { GitCompare } from 'lucide-react';

interface ComparePageProps {
  params: Promise<{ secureSlug: string }>;
}

export default async function ComparePage({ params }: ComparePageProps) {
  const { secureSlug } = await params;
  const result = ClientReportResolver.resolvePublishedReport(secureSlug);

  if (result.status !== 'ok' || !result.snapshot) {
    notFound();
  }

  const { snapshot } = result;

  return (
    <div className="shell py-10 space-y-8">
      <div className="border-b border-[var(--border)] pb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--purple-ink)] uppercase tracking-wider mb-2">
          <GitCompare className="w-4 h-4 text-[var(--purple)]" />
          <span>Interactive Comparative Matrix</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-black text-[var(--text)] tracking-tight">
          Campaign Flight Comparison
        </h1>
        <p className="text-sm text-[var(--text-2)] max-w-3xl mt-2 leading-relaxed font-normal">
          Select between 2 and 5 campaign flights to evaluate creator quota coverage, booking velocities, estimated impression footprints, and media deliverables side by side.
        </p>
      </div>

      <ComparisonMatrix campaigns={snapshot.campaigns} />
    </div>
  );
}
