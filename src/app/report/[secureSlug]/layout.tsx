import React from 'react';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { ClientHeader } from '@/components/client-report/ClientHeader';
import { ScrollToTopButton } from '@/components/client-report/ScrollToTopButton';

interface ClientReportLayoutProps {
  children: React.ReactNode;
  params: Promise<{ secureSlug: string }>;
}

export default async function ClientReportLayout({ children, params }: ClientReportLayoutProps) {
  const { secureSlug } = await params;
  const result = ClientReportResolver.resolvePublishedReport(secureSlug);

  if (result.status !== 'ok' || !result.snapshot) {
    notFound();
  }

  // Optimize header payload: ClientHeader only requires client title, version, and brand list
  const headerSnapshot = ClientReportResolver.getOptimizedSnapshot(result.snapshot, 0, 0);

  return (
    <div className="min-h-screen flex flex-col justify-between" style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}>
      <div id="prog" />
      <ClientHeader snapshot={headerSnapshot} slug={secureSlug} />
      <main className="flex-1">
        {children}
      </main>
      <footer className="footer max-w-[1500px] mx-auto px-6 py-6 w-full flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[var(--border)] text-[var(--text-3)] text-xs">
        <span>TryGC (Grand Community) · {result.snapshot.client.name} Client Performance Intelligence</span>
        <div className="flex items-center gap-3">
          <span>Verified Snapshot {result.snapshot.report.latest_published_version_id}</span>
          <span>•</span>
          <span>Immutable Publication Contract</span>
        </div>
      </footer>
      <ScrollToTopButton />
    </div>
  );
}
