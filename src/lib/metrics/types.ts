// TryGC Dynamic Reporting Platform - Metric Engine Types

export type MetricAvailability = 'available' | 'missing' | 'not_applicable';

export interface MetricResult<T = number> {
  value: T | null;
  availability: MetricAvailability;
  source: string[];
  calculation: string;
  lastUpdated: string | null;
  qualityWarnings?: string[];
}

export interface MetricScope {
  reportId?: string;
  clientId?: string;
  brandIds?: string[];
  campaignIds?: string[];
  influencerIds?: string[];
  platform?: string;
  city?: string;
  country?: string;
  periodStart?: string;
  periodEnd?: string;
}

export interface MetricLineageItem {
  metricKey: string;
  formula: string;
  sourceTables: string[];
  sourceRecordCount: number;
  inputValuesSummary: Record<string, any>;
  evaluatedAt: string;
  qualityStatus: 'passed' | 'warning' | 'error';
  warnings: string[];
}
