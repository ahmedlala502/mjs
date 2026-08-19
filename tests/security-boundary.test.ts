import { describe, it, expect, beforeEach } from 'vitest';
import { ClientReportResolver } from '../src/lib/resolvers/client-report-resolver';
import { DatabaseStore } from '../src/lib/db/store';
import { seedMGSData } from '../src/lib/db/seed-mgs';

describe('Security & Data Boundary Tests', () => {
  beforeEach(() => {
    seedMGSData();
  });

  it('allows access to published report by secure slug', () => {
    const res = ClientReportResolver.resolvePublishedReport('mgs-q3-2026');
    expect(res.status).toBe('ok');
    expect(res.snapshot).toBeDefined();
    expect(res.snapshot?.client.name).toBe('MGS Group');
    expect(res.snapshot?.brands.length).toBe(17);
  });

  it('rejects access to draft / unpublished report from client resolver', () => {
    const store = DatabaseStore.getInstance();
    const draftReport = {
      id: 'rep_draft_secret',
      client_id: 'client_mgs',
      name: 'Internal Draft Strategy',
      slug: 'internal-draft-strategy',
      template_id: 'executive',
      reporting_period_start: '2026-08-01',
      reporting_period_end: '2026-08-31',
      status: 'draft' as const,
      latest_published_version_id: null,
      created_by: 'analyst_internal',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    store.saveReport(draftReport);

    const res = ClientReportResolver.resolvePublishedReport('internal-draft-strategy');
    expect(res.status).toBe('not_found');
    expect(res.snapshot).toBeUndefined();
  });

  it('does not expose unapproved draft insights to client snapshot', () => {
    const res = ClientReportResolver.resolvePublishedReport('mgs-q3-2026');
    expect(res.status).toBe('ok');
    const insights = res.snapshot?.insights || [];
    expect(insights.length).toBeGreaterThan(0);
    // Every insight present in the client snapshot must be approved
    for (const ins of insights) {
      expect(ins.status).toBe('approved');
    }
  });

  it('returns null when querying a non-existent brand slug in published scope', () => {
    const res = ClientReportResolver.resolveBrand('mgs-q3-2026', 'non-existent-brand-xyz');
    expect(res).toBeNull();
  });

  it('returns valid brand detail with scoped campaigns and content for valid brand', () => {
    const res = ClientReportResolver.resolveBrand('mgs-q3-2026', 'brand_zuma');
    expect(res).toBeDefined();
    expect(res?.brand.name).toBe('Zuma');
    expect(res?.brand.metrics.views).toBe(10436688183);
  });
});
