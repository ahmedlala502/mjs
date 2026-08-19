import { describe, it, expect, beforeEach } from 'vitest';
import { QualityValidator } from '../src/lib/publishing/quality-validator';
import { DatabaseStore } from '../src/lib/db/store';
import { seedMGSData } from '../src/lib/db/seed-mgs';

describe('Quality Control & Validation Engine', () => {
  beforeEach(() => {
    seedMGSData();
  });

  it('passes all 12 checks for seeded MGS Group baseline report', () => {
    const store = DatabaseStore.getInstance();
    const report = store.getReportById('rep_mgs_q3_2026')!;
    const client = store.getClientById(report.client_id)!;
    const brands = store.getBrands(client.id);
    const campaigns = store.getCampaigns();
    const influencers = store.getInfluencers();
    const content = store.getContent();
    const insights = store.getReportInsights(report.id);
    const sections = store.getReportSections(report.id);
    const kpis = store.getReportKpis(report.id);

    const qReport = QualityValidator.validate({
      report,
      brands,
      campaigns,
      influencers,
      content,
      insights,
      sections,
      kpis
    });

    expect(qReport.score).toBe(100);
    expect(qReport.canPublish).toBe(true);
    expect(qReport.criticalFailures).toBe(0);
    expect(qReport.passedChecks).toBe(12);
  });

  it('blocks publishing when unapproved draft insights are included', () => {
    const store = DatabaseStore.getInstance();
    const report = store.getReportById('rep_mgs_q3_2026')!;
    const client = store.getClientById(report.client_id)!;
    const brands = store.getBrands(client.id);
    const campaigns = store.getCampaigns();
    const influencers = store.getInfluencers();
    const content = store.getContent();
    const insights = [
      ...store.getReportInsights(report.id),
      {
        id: 'ins_unapproved_test',
        report_id: report.id,
        version_id: null,
        insight_type: 'executive_summary',
        source: 'ai' as const,
        title: 'Unverified Speculative Conclusion',
        body: 'This insight has not been reviewed by an analyst.',
        evidence: {},
        status: 'draft' as const,
        pinned: false,
        display_order: 99,
        created_by: 'ai_bot',
        approved_by: null,
        approved_at: null
      }
    ];
    const sections = store.getReportSections(report.id);
    const kpis = store.getReportKpis(report.id);

    const qReport = QualityValidator.validate({
      report,
      brands,
      campaigns,
      influencers,
      content,
      insights,
      sections,
      kpis
    });

    expect(qReport.canPublish).toBe(false);
    expect(qReport.criticalFailures).toBeGreaterThan(0);
    const insightCheck = qReport.checks.find(c => c.id === 'check-unapproved-insights');
    expect(insightCheck?.passed).toBe(false);
  });
});
