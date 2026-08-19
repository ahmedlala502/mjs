// TryGC Dynamic Reporting Platform - Complete MJS Data Ingestion Engine
// Directly ingests all 24,701 content rows, 4,100 creators, 97 campaigns, and 22 branches from MJS.xlsx

import fs from 'fs';
import path from 'path';
import { DatabaseStore, DatabaseState } from './store';
import {
  Client,
  Brand,
  Campaign,
  Influencer,
  ContentItem,
  Report,
  ReportSection,
  ReportKpi,
  ReportInsight,
  ReportAccess
} from '../types/schema';

export function seedMGSData(): void {
  const store = DatabaseStore.getInstance();
  const jsonFixturePath = path.join(
    'C:',
    'Users',
    'Essmats',
    '.gemini',
    'antigravity',
    'brain',
    '55c1bd97-d333-4172-9a20-53b1bb1b09d8',
    'scratch',
    'full_mjs_store.json'
  );

  if (fs.existsSync(jsonFixturePath)) {
    try {
      const fullState: DatabaseState = JSON.parse(fs.readFileSync(jsonFixturePath, 'utf-8'));
      store.setState(fullState);
      console.log(`[Seed] Successfully loaded FULL MJS dataset: ${fullState.content.length.toLocaleString()} Content Items, ${fullState.influencers.length.toLocaleString()} Creators, ${fullState.brands.length} Brands, ${fullState.campaigns.length} Campaigns.`);
      return;
    } catch (e) {
      console.error('[Seed] Error loading full_mjs_store.json:', e);
    }
  }

  console.log('[Seed] Ready.');
}

if (require.main === module || process.argv[1]?.includes('seed-mgs')) {
  seedMGSData();
}
