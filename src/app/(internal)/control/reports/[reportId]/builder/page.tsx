import React from 'react';
import { notFound } from 'next/navigation';
import { DatabaseStore } from '@/lib/db/store';
import { ReportBuilderWizard } from '@/components/internal/ReportBuilderWizard';

interface ReportBuilderPageProps {
  params: Promise<{ reportId: string }>;
}

export default async function ReportBuilderPage({ params }: ReportBuilderPageProps) {
  const { reportId } = await params;
  const store = DatabaseStore.getInstance();
  const report = store.getReportById(reportId);

  if (!report) {
    notFound();
  }

  const clients = store.getClients();
  const brands = store.getBrands(report.client_id);
  const campaigns = store.getCampaigns();
  const influencers = store.getInfluencers();
  const content = store.getContent();
  const insights = store.getReportInsights(report.id);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-950 tracking-tight">Edit & Publish Report</h1>
        <p className="text-sm text-gray-600 mt-1">Managing report configuration for {report.name}.</p>
      </div>

      <ReportBuilderWizard
        initialReport={report}
        clients={clients}
        allBrands={brands}
        allCampaigns={campaigns}
        allInfluencers={influencers}
        allContent={content}
        allInsights={insights}
      />
    </div>
  );
}
