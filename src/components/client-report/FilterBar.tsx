'use client';

import React from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

interface FilterBarProps {
  brands: { id: string; name: string }[];
  selectedBrand: string;
  onBrandChange: (brand: string) => void;
  selectedPlatform: string;
  onPlatformChange: (platform: string) => void;
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  brands,
  selectedBrand,
  onBrandChange,
  selectedPlatform,
  onPlatformChange,
  selectedPeriod,
  onPeriodChange,
}) => {
  const isFiltered = selectedBrand !== 'All' || selectedPlatform !== 'All';

  return (
    <div className="filterbar glass">
      <span className="lbl flex items-center gap-1.5">
        <SlidersHorizontal className="w-3 h-3" />
        Report view
      </span>

      <select
        className="filter"
        value={selectedBrand}
        onChange={e => onBrandChange(e.target.value)}
        aria-label="Filter by Brand"
      >
        <option value="All">All brands ({brands.length})</option>
        {brands.map(b => (
          <option key={b.id} value={b.name}>
            {b.name}
          </option>
        ))}
      </select>

      <select
        className="filter"
        value={selectedPlatform}
        onChange={e => onPlatformChange(e.target.value)}
        aria-label="Filter by Platform"
      >
        <option value="All">All platforms</option>
        <option value="Instagram">Instagram</option>
        <option value="TikTok">TikTok</option>
        <option value="Snapchat">Snapchat</option>
        <option value="YouTube">YouTube</option>
      </select>

      <select
        className="filter"
        value={selectedPeriod}
        onChange={e => onPeriodChange(e.target.value)}
        aria-label="Reporting Period"
      >
        <option value="Jan–Aug 2026">Jan–Aug 2026 (Full Flight)</option>
        <option value="Q2 2026">Q2 2026</option>
        <option value="Q1 2026">Q1 2026</option>
      </select>

      {isFiltered && (
        <button
          onClick={() => {
            onBrandChange('All');
            onPlatformChange('All');
          }}
          className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand)] hover:underline ml-2"
        >
          <X className="w-3 h-3" />
          Reset Filters
        </button>
      )}
    </div>
  );
};
