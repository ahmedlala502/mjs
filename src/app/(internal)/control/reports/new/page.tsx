import React from 'react';
import { DatabaseStore } from '@/lib/db/store';
import { ReportBuilderWizard } from '@/components/internal/ReportBuilderWizard';

export default function NewReportPage() {
  const store = DatabaseStore.getInstance();
  const clients = store.getClients();
  const brands = store.getBrands();
  const campaigns = store.getCampaigns();
  const influencers = store.getInfluencers();
  const content = store.getContent();
  const insights = store.getReportInsights('rep_mgs_q3_2026');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-950 tracking-tight">10-Step Report Builder Wizard</h1>
        <p className="text-sm text-gray-600 mt-1">Configure, curate, validate, and publish a new dynamic client performance report.</p>
      </div>

      <ReportBuilderWizard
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
