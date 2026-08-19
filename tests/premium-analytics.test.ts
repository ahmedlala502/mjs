import { describe, it, expect, beforeEach } from 'vitest';
import { MetricEngine } from '../src/lib/metrics/engine';
import { DatabaseStore } from '../src/lib/db/store';
import { seedMGSData } from '../src/lib/db/seed-mgs';

describe('MetricEngine — Premium Analytics Functions', () => {
  beforeEach(() => {
    seedMGSData();
  });

  it('computes format share across the content corpus', () => {
    const store = DatabaseStore.getInstance();
    const content = store.getContent();
    const share = MetricEngine.formatShare(content);

    expect(share.length).toBeGreaterThan(0);
    const total = share.reduce((sum, f) => sum + f.count, 0);
    expect(total).toBe(content.length);
    const pctSum = share.reduce((sum, f) => sum + f.percentage, 0);
    expect(pctSum).toBeCloseTo(100, 0);
  });

  it('builds a chronological monthly trend from publish timestamps', () => {
    const store = DatabaseStore.getInstance();
    const content = store.getContent();
    const trends = MetricEngine.monthlyTrends(content);

    expect(trends.length).toBeGreaterThan(0);
    // Chronological order (parse display labels back to sortable keys)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const sortKey = (label: string) => {
      const [m, y] = label.split(' ');
      return Number(y) * 100 + monthNames.indexOf(m);
    };
    for (let i = 1; i < trends.length; i++) {
      expect(sortKey(trends[i].month)).toBeGreaterThan(sortKey(trends[i - 1].month));
    }
    // Deliverables reconcile to content count
    const totalDeliverables = trends.reduce((sum, t) => sum + t.deliverables, 0);
    expect(totalDeliverables).toBeLessThanOrEqual(content.length);
    // Video + image split reconciles per month
    for (const t of trends) {
      expect(t.videos + t.images).toBe(t.deliverables);
    }
  });

  it('computes percentiles for a numeric series', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const p = MetricEngine.percentiles(values);
    expect(p.median).toBe(6);
    expect(p.p10).toBe(2);
    expect(p.p90).toBe(9);
  });

  it('computes concentration share of the top fraction', () => {
    const values = [100, 1, 1, 1, 1, 1, 1, 1, 1, 1];
    const share = MetricEngine.concentrationShare(values, 0.1);
    expect(share).toBeCloseTo(91.7, 0);
  });

  it('returns zeroed percentiles for empty series without throwing', () => {
    const p = MetricEngine.percentiles([]);
    expect(p.median).toBe(0);
    expect(MetricEngine.concentrationShare([])).toBe(0);
  });
});
