import React from 'react';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { PresentationDeck } from '@/components/client-report/PresentationDeck';

interface PresentationPageProps {
  params: Promise<{ secureSlug: string }>;
}

export default async function PresentationPage({ params }: PresentationPageProps) {
  const { secureSlug } = await params;
  const result = ClientReportResolver.resolvePublishedReport(secureSlug);

  if (result.status !== 'ok' || !result.snapshot) {
    notFound();
  }

  const snapshot = ClientReportResolver.getOptimizedSnapshot(result.snapshot, 24, 24);

  return <PresentationDeck snapshot={snapshot} slug={secureSlug} />;
}
