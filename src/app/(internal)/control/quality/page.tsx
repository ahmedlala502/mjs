import React from 'react';
import { DatabaseStore } from '@/lib/db/store';
import { QualityValidator } from '@/lib/publishing/quality-validator';
import { QualityScorecard } from '@/components/internal/QualityScorecard';
import { ShieldCheck } from 'lucide-react';

export default function QualityPage() {
  const store = DatabaseStore.getInstance();
  const reports = store.getReports();
  const report = reports[0];
  const brands = store.getBrands();
  const campaigns = store.getCampaigns();
  const influencers = store.getInfluencers();
  const content = store.getContent();
  const insights = store.getReportInsights(report?.id || 'rep_mgs_q3_2026');
  const sections = store.getReportSections(report?.id || 'rep_mgs_q3_2026');
  const kpis = store.getReportKpis(report?.id || 'rep_mgs_q3_2026');

  const qualityReport = QualityValidator.validate({
    report,
    brands,
    campaigns,
    influencers,
    content,
    insights,
    sections,
    kpis
  });

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-[#5842E3] uppercase tracking-wider mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>Pre-Publish Quality Gate</span>
        </div>
        <h1 className="text-3xl font-black text-gray-950 tracking-tight">Quality Control Diagnostics</h1>
        <p className="text-sm text-gray-600 mt-1">
          Automated 12-check validation suite evaluating metadata integrity, brand coverage, asset deduplication, and insight approval status.
        </p>
      </div>

      <QualityScorecard qualityReport={qualityReport} />
    </div>
  );
}
