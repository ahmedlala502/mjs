import { describe, it, expect, beforeEach } from 'vitest';
import { PublishTransaction } from '../src/lib/publishing/publish-transaction';
import { DatabaseStore } from '../src/lib/db/store';
import { seedMGSData } from '../src/lib/db/seed-mgs';

describe('Publication Engine & Immutability Tests', () => {
  beforeEach(() => {
    seedMGSData();
  });

  it('creates an immutable published version snapshot with incremented version number', () => {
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

    const publishRes = PublishTransaction.execute({
      report,
      client,
      brands,
      campaigns,
      influencers,
      content,
      insights,
      sections,
      kpis,
      publishedBy: 'test_admin'
    }, 1);

    expect(publishRes.success).toBe(true);
    expect(publishRes.version).toBeDefined();
    expect(publishRes.version?.version_number).toBe(2);
    expect(publishRes.version?.snapshot.aggregates.totalViews).toBe(77898488459);
    expect(publishRes.auditEvent?.action).toBe('REPORT_PUBLISHED');
  });

  it('preserves historical version snapshot even if underlying raw brand data changes', () => {
    const store = DatabaseStore.getInstance();
    const v1 = store.getReportVersion('ver_rep_mgs_q3_2026_1')!;
    expect(v1).toBeDefined();
    const frozenViews = v1.snapshot.aggregates.totalViews;

    // Mutate raw brand in database
    const zuma = store.getBrandById('brand_zuma')!;
    zuma.name = 'Zuma Renamed';
    store.saveClient(store.getClientById('client_mgs')!);

    // Re-fetch historical version
    const reFetchedV1 = store.getReportVersion('ver_rep_mgs_q3_2026_1')!;
    expect(reFetchedV1.snapshot.aggregates.totalViews).toBe(frozenViews);
    expect(reFetchedV1.snapshot.brands.find(b => b.id === 'brand_zuma')?.name).toBe('Zuma');
  });
});
