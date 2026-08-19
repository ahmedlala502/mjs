import React from 'react';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { ReportOverviewClient } from '@/components/client-report/ReportOverviewClient';

interface OverviewPageProps {
  params: Promise<{ secureSlug: string }>;
}

export default async function OverviewPage({ params }: OverviewPageProps) {
  const { secureSlug } = await params;
  const result = ClientReportResolver.resolvePublishedReport(secureSlug);

  if (result.status !== 'ok' || !result.snapshot) {
    notFound();
  }

  // Optimize payload for ultra-fast, smooth 60fps rendering without 30MB lag
  const optimizedSnapshot = ClientReportResolver.getOptimizedSnapshot(result.snapshot, 64, 64);

  return (
    <ReportOverviewClient snapshot={optimizedSnapshot} slug={secureSlug} />
  );
}
