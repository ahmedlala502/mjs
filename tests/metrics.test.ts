import { describe, it, expect, beforeEach } from 'vitest';
import { MetricEngine } from '../src/lib/metrics/engine';
import { DatabaseStore } from '../src/lib/db/store';
import { seedMGSData } from '../src/lib/db/seed-mgs';

describe('MetricEngine & MGS Fixture Reconciliation', () => {
  beforeEach(() => {
    seedMGSData();
  });

  it('reconciles total MGS portfolio views across 17 brands', () => {
    const store = DatabaseStore.getInstance();
    const brands = store.getBrands();
    const viewsRes = MetricEngine.totalViews(brands);

    expect(viewsRes.availability).toBe('available');
    expect(viewsRes.value).toBe(77898488459); // 77.89 Billion
  });

  it('reconciles total MGS portfolio reach', () => {
    const store = DatabaseStore.getInstance();
    const brands = store.getBrands();
    const reachRes = MetricEngine.totalReach(brands);

    expect(reachRes.availability).toBe('available');
    expect(reachRes.value).toBe(2471872203); // 2.47 Billion
  });

  it('reconciles Zuma individual brand metrics', () => {
    const store = DatabaseStore.getInstance();
    const zuma = store.getBrandById('brand_zuma');
    expect(zuma).toBeDefined();
    expect(zuma?.metadata.views).toBe(10436688183);
    expect(zuma?.metadata.reach).toBe(389691704);
    expect(zuma?.metadata.unique).toBe(894);
    expect(zuma?.metadata.engagementsEstimated).toBe(10950337);
  });

  it('strictly enforces 0 !== missing for unmeasured metrics', () => {
    const brandWithoutMetrics: any = {
      id: 'brand_empty',
      client_id: 'client_1',
      name: 'Unmeasured Brand',
      slug: 'unmeasured-brand',
      logo_url: '',
      status: 'active',
      metadata: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const res = MetricEngine.totalReach([brandWithoutMetrics]);
    expect(res.availability).toBe('missing');
    expect(res.value).toBeNull();
    expect(MetricEngine.formatValue(res)).toBe('—');
  });

  it('computes platform distribution correctly without fabrications', () => {
    const store = DatabaseStore.getInstance();
    const brands = store.getBrands();
    const platforms = MetricEngine.platformBreakdown(brands);

    expect(platforms.length).toBeGreaterThan(0);
    const ig = platforms.find(p => p.platform.toLowerCase() === 'instagram');
    expect(ig).toBeDefined();
    expect(ig?.count).toBeGreaterThan(10000);
  });
});
